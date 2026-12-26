import {describe, expect, it, vi} from 'vite-plus/test'
import {QueueService} from '@main/services/QueueService.js'
import type {DownloadService} from '@main/services/DownloadService.js'
import {collectLiveTempDirs} from '@main/services/download/startupTempSweep.js'
import {transition} from '@shared/queueTransition.js'
import {queueItemSchema} from '@shared/queueItemSchema.js'
import {createFakeQueueStore} from '../helpers/fakeQueueStore.js'
import {makeItem} from '../shared/fixtures.js'

function makeDownloadStub() {
	return {
		on: vi.fn(),
		off: vi.fn(),
		start: vi.fn().mockResolvedValue({ok: false, error: {code: 'validation', message: 'stub'}}),
		resume: vi.fn().mockResolvedValue({ok: true, data: {resumed: false}}),
		pause: vi.fn().mockResolvedValue({ok: true, data: {paused: true}}),
		cancel: vi.fn().mockResolvedValue({ok: true, data: {cancelled: true}}),
		setMaxConcurrent: vi.fn()
	} as unknown as DownloadService
}

describe('fakeQueueStore + QueueService persistence failure paths', () => {
	it('raises save-failed when save() fails', async () => {
		const store = createFakeQueueStore()
		const qs = new QueueService(store, makeDownloadStub())
		await qs.init()

		const saveFailed = vi.fn()
		qs.on('save-failed', saveFailed)
		store.failNextSave({code: 'unknown', message: 'The queue file could not be written (ENOSPC)'})

		qs.add([makeItem({id: 'a', status: 'pending'})])
		await vi.waitFor(() => expect(saveFailed).toHaveBeenCalledOnce())
	})

	it('preserves previous saved form and rejects schema-invalid rows on save()', async () => {
		const store = createFakeQueueStore()
		const valid = makeItem({id: 'row-1', status: 'error', error: {kind: 'network', raw: 'offline'}, resumeContext: {kind: 'media-retry', tempDir: '/tmp/out/.creelbox-temp/12345678', reason: 'media-transfer', failureKind: 'network'}})
		expect((await store.save([valid])).ok).toBe(true)

		// Violate queueItemSchema: resumeContext.failureKind does not match error.kind.
		const invalid = {...valid, error: {kind: 'rateLimit' as const, raw: '429'}}
		const result = await store.save([invalid])
		expect(result.ok).toBe(false)
		expect(store.readStored()).toHaveLength(1)
		expect(store.readStored()[0]?.error?.kind).toBe('network')
	})

	it('starts empty without throwing when load() fails', async () => {
		const store = createFakeQueueStore()
		store.failNextLoad({code: 'validation', message: 'Queue file is corrupted: the queue is not a list'})
		const qs = new QueueService(store, makeDownloadStub())
		await qs.init()

		expect(qs.snapshot()).toEqual([])
	})

	it('drops corrupt rows and keeps valid rows during load()', async () => {
		const store = createFakeQueueStore()
		const good = makeItem({id: 'good', status: 'pending'})
		const corrupt = {id: 'bad', url: 'not-a-url', status: 'running'}
		store.seedRaw([corrupt, good], true)

		const qs = new QueueService(store, makeDownloadStub())
		await qs.init()

		expect(qs.snapshot().map(i => i.id)).toEqual(['good'])
		expect(qs.snapshotPayload().schedulerPaused).toBe(true)
	})

	it('preserves tempDir on crashed running rows across save/load and protects it in collectLiveTempDirs', async () => {
		const tempDir = '/tmp/out/.creelbox-temp/12345678'
		const store = createFakeQueueStore()
		const running = makeItem({id: 'crash-1', outputDir: '/tmp/out', status: 'running', lastJobId: 'job-1', tempDir})

		expect((await store.save([running])).ok).toBe(true)
		const loaded = await store.load()
		expect(loaded.ok).toBe(true)
		if (!loaded.ok) return
		expect(loaded.data.items).toHaveLength(1)
		expect(loaded.data.items[0]).toMatchObject({id: 'crash-1', status: 'pending', tempDir, lastJobId: undefined})
		expect(collectLiveTempDirs(loaded.data.items).has(tempDir)).toBe(true)
	})

	it('clears top-level tempDir when an early failure transitions a running row to error with resumeContext', () => {
		const tempDir = '/tmp/out/.creelbox-temp/12345678'
		const running = makeItem({id: 'fail-1', outputDir: '/tmp/out', status: 'running', lastJobId: 'job-1', tempDir})

		for (const kind of ['outOfDiskSpace', 'network', 'unknown'] as const) {
			const failed = transition(running, {kind: 'failed', error: {kind, raw: 'boom'}, resumeContext: {kind: 'media-retry', tempDir, reason: kind === 'outOfDiskSpace' ? 'postprocess' : 'media-transfer', failureKind: kind}})
			expect(failed.status).toBe('error')
			expect(failed.tempDir).toBeUndefined()
			expect(failed.resumeContext).toMatchObject({tempDir, failureKind: kind})
			expect(queueItemSchema.safeParse(failed).success).toBe(true)
		}
	})
})
