// @vitest-environment node

import {describe, it, expect, vi} from 'vite-plus/test'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {EventEmitter} from 'node:events'
import {QueueService} from '@main/services/QueueService.js'
import {QueueStore} from '@main/stores/QueueStore.js'
import {createFakeQueueStore} from '../helpers/fakeQueueStore.js'
import {DEFAULT_UNDO_WINDOW_MS} from '@main/services/download/queueClearAndRetry.js'
import {QueueResumeLifecycle} from '@main/services/download/QueueResumeLifecycle.js'
import type {DownloadService} from '@main/services/DownloadService.js'
import type {QueueArtifactEvent, QueueResumeContext, StatusEvent, ProgressEvent} from '@shared/types.js'
import {ok, fail} from '@shared/result.js'
import {createAppError} from '@main/utils/errorFactory.js'
import {makeItem} from '../shared/fixtures.js'
import log from 'electron-log/main.js'

class FakeDownloadService extends EventEmitter {
	start = vi.fn()
	cancel = vi.fn()
	pause = vi.fn()
	resume = vi.fn()
}

function fakeStore() {
	const store = createFakeQueueStore()
	vi.spyOn(store, 'load')
	vi.spyOn(store, 'save')
	return store
}

function makeService() {
	const ds = new FakeDownloadService()
	const qs = new QueueService(fakeStore(), ds as unknown as DownloadService)
	return {qs, ds}
}

function doneStatus(jobId: string): StatusEvent {
	return {jobId, stage: 'done', statusKey: 'complete', at: new Date().toISOString()}
}

function errorStatus(jobId: string): StatusEvent {
	return {jobId, stage: 'error', statusKey: 'ytdlpProcessError', at: new Date().toISOString(), error: {kind: 'unknown', raw: 'yt-dlp exited 1'}}
}

const RESUME_CONTEXT: QueueResumeContext = {kind: 'media-retry', tempDir: '/tmp/.creelbox-temp/resume', reason: 'media-transfer', failureKind: 'network'}

function progressEvent(jobId: string, percent: number): ProgressEvent {
	return {jobId, percent, line: `${percent}%`, at: new Date().toISOString()}
}

function artifactEvent(jobId: string, path: string, kind: QueueArtifactEvent['kind'] = 'media'): QueueArtifactEvent {
	return {jobId, path, kind, at: '2026-06-18T10:00:00.000Z'}
}

describe('QueueService — downloadService listener path', () => {
	it('resolves a persisted probe info-json ref before starting a queued item', async () => {
		const ds = new FakeDownloadService()
		ds.start.mockResolvedValue(ok({job: {id: 'job-ref', url: '', outputDir: '/tmp', status: 'running', createdAt: '', updatedAt: ''}}))
		const cache = {resolve: vi.fn().mockResolvedValue('/cache/probe.info.json'), delete: vi.fn()}
		const qs = new QueueService(fakeStore(), ds as unknown as DownloadService, 0, 1, undefined, cache as never)
		const ref = {id: '00000000-0000-4000-8000-000000000001', createdAt: '2026-06-14T00:00:00.000Z', videoId: 'abc'}
		qs.add([makeItem({id: 'with-ref', status: 'pending', probeInfoJsonRef: ref})])
		vi.mocked(log.info).mockClear()

		await qs.start('with-ref')

		expect(cache.resolve).toHaveBeenCalledWith(ref)
		expect(log.info).toHaveBeenCalledWith('probe info-json resolved', {itemId: 'with-ref', probeInfoJsonRef: ref, probeInfoJsonPath: '/cache/probe.info.json'})
		expect(ds.start).toHaveBeenCalledWith(expect.objectContaining({probeInfoJsonPath: '/cache/probe.info.json'}))
	})

	it('passes the probe withheld-formats signal along with the resolved info-json', async () => {
		const ds = new FakeDownloadService()
		ds.start.mockResolvedValue(ok({job: {id: 'job-limited', url: '', outputDir: '/tmp', status: 'running', createdAt: '', updatedAt: ''}}))
		const cache = {resolve: vi.fn().mockResolvedValue('/cache/limited.info.json'), delete: vi.fn()}
		const qs = new QueueService(fakeStore(), ds as unknown as DownloadService, 0, 1, undefined, cache as never)
		qs.add([makeItem({id: 'limited', status: 'pending', probeInfoJsonRef: {id: '00000000-0000-4000-8000-000000000003', createdAt: '2026-06-14T00:00:00.000Z', formatsWithheld: true}})])

		await qs.start('limited')

		expect(ds.start).toHaveBeenCalledWith(expect.objectContaining({probeInfoJsonPath: '/cache/limited.info.json', probeFormatsWithheld: true}))
	})

	it('downloadService emitting status done → item status=done, progressPercent=100', () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1'})])

		ds.emit('status', doneStatus('job-1'))

		const [item] = qs.snapshot()
		expect(item.status).toBe('done')
		expect(item.progressPercent).toBe(100)
	})

	it('keeps accepting final artifacts for a job after the item reaches done', () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'q-final-artifact', status: 'running', lastJobId: 'job-final-artifact', artifacts: []})])

		ds.emit('status', doneStatus('job-final-artifact'))
		ds.emit('artifact', artifactEvent('job-final-artifact', '/tmp/final/video.mkv'))

		const [item] = qs.snapshot()
		expect(item.status).toBe('done')
		expect(item.artifacts).toEqual([expect.objectContaining({kind: 'media', path: '/tmp/final/video.mkv', fileName: 'video.mkv'})])
	})

	it('completion deletes the probe info-json cache entry and clears the queue ref', async () => {
		const ds = new FakeDownloadService()
		const cache = {resolve: vi.fn(), delete: vi.fn().mockResolvedValue(undefined)}
		const qs = new QueueService(fakeStore(), ds as unknown as DownloadService, 1, 1, undefined, cache as never)
		const ref = {id: '00000000-0000-4000-8000-000000000001', createdAt: '2026-06-14T00:00:00.000Z', videoId: 'abc'}
		qs.add([makeItem({id: 'q-complete-ref', status: 'running', lastJobId: 'job-complete-ref', probeInfoJsonRef: ref})])

		ds.emit('status', doneStatus('job-complete-ref'))
		await expect.poll(() => cache.delete.mock.calls.length).toBe(1)

		expect(cache.delete).toHaveBeenCalledWith(ref)
		await expect.poll(() => qs.snapshot()[0]?.probeInfoJsonRef).toBeUndefined()
	})

	it('downloadService emitting status error → item status=error', () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'q-2', status: 'running', lastJobId: 'job-2'})])

		ds.emit('status', errorStatus('job-2'))

		const [item] = qs.snapshot()
		expect(item.status).toBe('error')
		expect(item.error).not.toBeNull()
	})

	it('downloadService emitting resumable media error stores resume context on the failed item', () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'q-resume', status: 'running', lastJobId: 'job-resume'})])

		ds.emit('status', {...errorStatus('job-resume'), error: {kind: 'network', raw: 'read reset'}, resumeContext: RESUME_CONTEXT} satisfies StatusEvent)

		const [item] = qs.snapshot()
		expect(item.status).toBe('error')
		expect(item.resumeContext).toEqual(RESUME_CONTEXT)
	})

	it('downloadService emitting progress → item progressPercent updated', () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'q-3', status: 'running', lastJobId: 'job-3'})])

		ds.emit('progress', progressEvent('job-3', 67))

		const [item] = qs.snapshot()
		expect(item.progressPercent).toBe(67)
	})

	it('does not rewrite queue.json on progress updates', async () => {
		const ds = new FakeDownloadService()
		const store = fakeStore()
		const qs = new QueueService(store, ds as unknown as DownloadService)
		qs.add([makeItem({id: 'q-progress-persist', status: 'running', lastJobId: 'job-progress-persist'})])
		await qs.flushSaves()
		vi.mocked(store.save).mockClear()

		ds.emit('progress', progressEvent('job-progress-persist', 40))
		ds.emit('progress', progressEvent('job-progress-persist', 60))
		qs.flushPendingProgressForTests()
		await qs.flushSaves()

		expect(qs.snapshot()[0]?.progressPercent).toBeCloseTo(60, 1)
		expect(store.save).not.toHaveBeenCalled()

		ds.emit('status', doneStatus('job-progress-persist'))
		await qs.flushSaves()
		expect(store.save).toHaveBeenCalledTimes(1)
	})

	it('downloadService emitting artifact records it on the matching queue item', () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'q-artifact', status: 'running', lastJobId: 'job-artifact'})])

		ds.emit('artifact', artifactEvent('job-artifact', '/tmp/video.mkv', 'media'))
		ds.emit('artifact', artifactEvent('job-artifact', '/tmp/video.en.vtt', 'subtitle'))
		ds.emit('artifact', artifactEvent('unknown-job', '/tmp/ignored.mkv', 'media'))

		const [item] = qs.snapshot()
		expect(item.artifacts).toEqual([
			{id: 'artifact:/tmp/video.mkv', kind: 'media', path: '/tmp/video.mkv', fileName: 'video.mkv', discoveredAt: '2026-06-18T10:00:00.000Z'},
			{id: 'artifact:/tmp/video.en.vtt', kind: 'subtitle', path: '/tmp/video.en.vtt', fileName: 'video.en.vtt', discoveredAt: '2026-06-18T10:00:00.000Z'}
		])
	})

	it('cancel-all removes a running item from persisted restart state', async () => {
		const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'queue-service-'))
		const store = new QueueStore(dir)
		const ds = new FakeDownloadService()
		ds.cancel.mockResolvedValue({ok: true, data: {cancelled: true}})
		const qs = new QueueService(store, ds as unknown as DownloadService)

		qs.add([makeItem({id: 'q-cancel', status: 'running', lastJobId: 'job-cancel'})])

		const result = await qs.cancel(null)

		expect(result.ok).toBe(true)
		const reloaded = await store.load()
		expect(reloaded.ok).toBe(true)
		if (!reloaded.ok) return
		expect(reloaded.data.items).toEqual([])
	})
})

describe('QueueService — selection-aware actions', () => {
	it('applies pause only to valid selected queue items and reports skipped statuses', async () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'pending', status: 'pending'}), makeItem({id: 'running', status: 'running', lastJobId: 'job-running'}), makeItem({id: 'done', status: 'done'})])
		ds.pause.mockResolvedValue(ok({paused: true, tempDir: '/tmp/resume'}))

		const result = await qs.applySelectionAction('pause', ['pending', 'running', 'done', 'missing'])

		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.data).toEqual({
			action: 'pause',
			appliedIds: ['pending', 'running'],
			skipped: [
				{itemId: 'done', status: 'done', reason: 'invalid-status'},
				{itemId: 'missing', reason: 'not-found'}
			]
		})
		expect(qs.snapshot().find(item => item.id === 'pending')?.status).toBe('paused-held')
		expect(qs.snapshot().find(item => item.id === 'running')?.status).toBe('paused-active')
		expect(qs.snapshot().find(item => item.id === 'done')?.status).toBe('done')
	})

	it('applies retry only to error and cancelled selected queue items', async () => {
		const {qs} = makeService()
		qs.add([makeItem({id: 'error', status: 'error', error: {kind: 'unknown', raw: 'failed'}}), makeItem({id: 'cancelled', status: 'cancelled'}), makeItem({id: 'pending', status: 'pending'})])

		const result = await qs.applySelectionAction('retry', ['error', 'cancelled', 'pending'])

		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.data.appliedIds).toEqual(['error', 'cancelled'])
		expect(result.data.skipped).toEqual([{itemId: 'pending', status: 'pending', reason: 'invalid-status'}])
		expect(qs.snapshot().find(item => item.id === 'error')?.status).toBe('pending')
		expect(qs.snapshot().find(item => item.id === 'cancelled')?.status).toBe('pending')
	})

	it('does not auto-spawn the next selected item while pausing a selection', async () => {
		const {qs, ds} = makeService()
		ds.pause.mockResolvedValue(ok({paused: true, tempDir: '/tmp/resume'}))
		ds.start.mockResolvedValue(ok({job: {id: 'job-pending', url: '', outputDir: '/tmp', status: 'running', createdAt: '', updatedAt: ''}}))
		qs.add([makeItem({id: 'running', status: 'running', lastJobId: 'job-running'}), makeItem({id: 'pending', status: 'pending'})])

		const result = await qs.applySelectionAction('pause', ['running', 'pending'])

		expect(result.ok).toBe(true)
		if (!result.ok) return
		expect(result.data.appliedIds).toEqual(['running', 'pending'])
		expect(ds.start).not.toHaveBeenCalled()
		expect(qs.snapshot().map(item => [item.id, item.status])).toEqual([
			['running', 'paused-active'],
			['pending', 'paused-held']
		])
	})
})

describe('QueueService — output target changes', () => {
	it('updates output target for a pending item that never started without moving files', async () => {
		const root = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-queue-set-location-'))
		try {
			const fromDir = path.join(root, 'from')
			const toDir = path.join(root, 'to')
			await fs.mkdir(fromDir, {recursive: true})
			await fs.writeFile(path.join(fromDir, 'video.mkv'), 'media')
			const {qs} = makeService()
			// Nothing starts: a starting item keeps its folder.
			await qs.pauseAll()
			qs.add([makeItem({id: 'fresh-pending', status: 'pending', outputDir: fromDir, progressPercent: 0, artifacts: [{id: 'artifact:media', kind: 'media', path: path.join(fromDir, 'video.mkv'), fileName: 'video.mkv', discoveredAt: '2026-06-18T10:00:00.000Z'}]})])

			const result = await qs.changeOutputTarget(['fresh-pending'], toDir)

			expect(result.ok).toBe(true)
			if (!result.ok) return
			expect(result.data.items).toEqual([{itemId: 'fresh-pending', moved: [], missing: []}])
			expect(await fs.readFile(path.join(fromDir, 'video.mkv'), 'utf8')).toBe('media')
			const [item] = qs.snapshot()
			expect(item).toMatchObject({status: 'pending', outputDir: toDir})
			expect(item.artifacts[0]?.path).toBe(path.join(fromDir, 'video.mkv'))
		} finally {
			await fs.rm(root, {recursive: true, force: true})
		}
	})

	it('gives a failed item a new folder and frees the space it took in the old one', async () => {
		const root = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-set-location-'))
		const oldDir = path.join(root, 'old')
		const newDir = path.join(root, 'new')
		const tempDir = path.join(oldDir, '.creelbox-temp', 'job-old')
		await fs.mkdir(tempDir, {recursive: true})
		await fs.writeFile(path.join(tempDir, 'video.part'), 'partial')
		const {qs} = makeService()
		qs.add([makeItem({id: 'failed', status: 'error', outputDir: oldDir, error: {kind: 'network', raw: 'timed out'}, resumeContext: {...RESUME_CONTEXT, tempDir}})])

		const result = await qs.changeOutputTarget(['failed'], newDir)

		expect(result).toMatchObject({ok: true, data: {items: [{itemId: 'failed'}], skipped: []}})
		expect(qs.snapshot()[0]).toMatchObject({status: 'error', outputDir: newDir})
		await expect(fs.access(tempDir)).rejects.toThrow()
		await fs.rm(root, {recursive: true, force: true})
	})

	it('refuses an item whose download is starting', async () => {
		const root = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-set-location-'))
		const {qs, ds} = makeService()
		ds.start.mockReturnValue(new Promise(() => {}))
		qs.add([makeItem({id: 'starting', status: 'pending', outputDir: '/old', progressPercent: 0})])
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalled())

		const result = await qs.changeOutputTarget(['starting'], root)

		expect(result).toMatchObject({ok: true, data: {items: [], skipped: [{itemId: 'starting'}]}})
		expect(qs.snapshot()[0]?.outputDir).toBe('/old')
		await fs.rm(root, {recursive: true, force: true})
	})

	it('skips pending items that already started', async () => {
		const root = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-queue-started-pending-'))
		try {
			const fromDir = path.join(root, 'from')
			const toDir = path.join(root, 'to')
			await fs.mkdir(fromDir, {recursive: true})
			const {qs} = makeService()
			qs.add([makeItem({id: 'started-pending', status: 'pending', outputDir: fromDir, lastJobId: 'job-old', progressPercent: 0})])

			const result = await qs.changeOutputTarget(['started-pending'], toDir)

			expect(result.ok).toBe(true)
			if (!result.ok) return
			expect(result.data.items).toEqual([])
			expect(result.data.skipped).toEqual([{itemId: 'started-pending', status: 'pending', reason: 'invalid-status'}])
			expect(qs.snapshot()[0].outputDir).toBe(fromDir)
		} finally {
			await fs.rm(root, {recursive: true, force: true})
		}
	})

	it('skips retried pending items with resume context', async () => {
		const root = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-queue-resume-pending-'))
		try {
			const fromDir = path.join(root, 'from')
			const toDir = path.join(root, 'to')
			const tempDir = path.join(root, '.creelbox-temp', 'resume')
			await fs.mkdir(tempDir, {recursive: true})
			const {qs} = makeService()
			qs.add([makeItem({id: 'resume-pending', status: 'pending', outputDir: fromDir, progressPercent: 0, resumeContext: {...RESUME_CONTEXT, tempDir}})])

			const result = await qs.changeOutputTarget(['resume-pending'], toDir)

			expect(result.ok).toBe(true)
			if (!result.ok) return
			expect(result.data.items).toEqual([])
			expect(result.data.skipped).toEqual([{itemId: 'resume-pending', status: 'pending', reason: 'invalid-status'}])
			expect(qs.snapshot()[0]).toMatchObject({outputDir: fromDir, resumeContext: {...RESUME_CONTEXT, tempDir}})
		} finally {
			await fs.rm(root, {recursive: true, force: true})
		}
	})

	it('skips completed items instead of moving artifacts', async () => {
		const root = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-queue-skip-done-'))
		try {
			const fromDir = path.join(root, 'from')
			const toDir = path.join(root, 'to')
			await fs.mkdir(fromDir, {recursive: true})
			await fs.writeFile(path.join(fromDir, 'video.mkv'), 'media')
			const {qs} = makeService()
			qs.add([makeItem({id: 'done-skip', status: 'done', outputDir: fromDir, artifacts: [{id: 'artifact:media', kind: 'media', path: path.join(fromDir, 'video.mkv'), fileName: 'video.mkv', discoveredAt: '2026-06-18T10:00:00.000Z'}]})])

			const result = await qs.changeOutputTarget(['done-skip'], toDir)

			expect(result.ok).toBe(true)
			if (!result.ok) return
			expect(result.data.items).toEqual([])
			expect(result.data.skipped).toEqual([{itemId: 'done-skip', status: 'done', reason: 'invalid-status'}])
			expect(await fs.readFile(path.join(fromDir, 'video.mkv'), 'utf8')).toBe('media')
			const [item] = qs.snapshot()
			expect(item.outputDir).toBe(fromDir)
			expect(item.artifacts[0]?.path).toBe(path.join(fromDir, 'video.mkv'))
		} finally {
			await fs.rm(root, {recursive: true, force: true})
		}
	})

	it('skips a running item instead of racing an active downloader during output-target change', async () => {
		const root = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-queue-active-move-'))
		try {
			const fromDir = path.join(root, 'from')
			const toDir = path.join(root, 'to')
			const tempDir = path.join(fromDir, '.creelbox-temp', 'job-run')
			await fs.mkdir(tempDir, {recursive: true})
			await fs.writeFile(path.join(tempDir, 'partial.part'), 'partial')
			await fs.writeFile(path.join(fromDir, 'video.mkv'), 'media')
			const {qs, ds} = makeService()
			qs.add([makeItem({id: 'running-move', status: 'running', lastJobId: 'job-run', outputDir: fromDir, progressPercent: 12, artifacts: [{id: 'artifact:media', kind: 'media', path: path.join(fromDir, 'video.mkv'), fileName: 'video.mkv', discoveredAt: '2026-06-18T10:00:00.000Z'}]})])

			const result = await qs.changeOutputTarget(['running-move'], toDir)

			expect(result.ok).toBe(true)
			if (!result.ok) return
			expect(result.data.items).toEqual([])
			expect(result.data.skipped).toEqual([{itemId: 'running-move', status: 'running', reason: 'invalid-status'}])
			expect(ds.pause).not.toHaveBeenCalled()
			expect(ds.resume).not.toHaveBeenCalled()
			expect(ds.start).not.toHaveBeenCalled()
			expect(await fs.readFile(path.join(fromDir, 'video.mkv'), 'utf8')).toBe('media')
			expect(await fs.readFile(path.join(tempDir, 'partial.part'), 'utf8')).toBe('partial')
			const [item] = qs.snapshot()
			expect(item).toMatchObject({status: 'running', outputDir: fromDir, lastJobId: 'job-run'})
			expect(item.artifacts[0]?.path).toBe(path.join(fromDir, 'video.mkv'))
		} finally {
			await fs.rm(root, {recursive: true, force: true})
		}
	})

	it('keeps a moved artifact event even when the source artifact was not tracked', () => {
		const {qs} = makeService()
		qs.add([makeItem({id: 'running-artifact', status: 'running', lastJobId: 'job-artifact', outputDir: '/downloads', progressPercent: 55, artifacts: []})])

		qs.consumeArtifactEvent({jobId: 'job-artifact', kind: 'media', path: '/downloads/video.mkv', fromPath: '/downloads/.tmp/video.mkv', at: '2026-06-18T10:00:00.000Z'})

		const [item] = qs.snapshot()
		expect(item.artifacts).toEqual([{id: 'artifact:/downloads/video.mkv', kind: 'media', path: '/downloads/video.mkv', fileName: 'video.mkv', discoveredAt: '2026-06-18T10:00:00.000Z'}])
	})
})

describe('resume — cross-restart path', () => {
	it('passes tempDir from QueueItem to downloadService.start() when no in-memory paused job exists', async () => {
		const {qs, ds} = makeService()
		const savedTempDir = '/tmp/creelbox-test/072a2c22'

		qs.add([makeItem({id: 'r-1', status: 'paused-active', lastJobId: 'old-job-id', tempDir: savedTempDir})])

		// Simulate cross-restart: DownloadService has no memory of the old job.
		ds.resume.mockResolvedValue(ok({resumed: false}))
		ds.start.mockResolvedValue(ok({job: {id: 'new-job-id', url: '', outputDir: '/tmp', status: 'running', createdAt: '', updatedAt: ''}}))

		await qs.resume('r-1')

		expect(ds.start).toHaveBeenCalledOnce()
		const callArg = ds.start.mock.calls[0][0] as {tempDir?: string}
		expect(callArg.tempDir).toBe(savedTempDir)
	})

	it('does not pass tempDir when QueueItem has none (paused-active without tempDir)', async () => {
		const {qs, ds} = makeService()

		qs.add([makeItem({id: 'r-2', status: 'paused-active', lastJobId: 'old-job-id-2'})])

		ds.resume.mockResolvedValue(ok({resumed: false}))
		ds.start.mockResolvedValue(ok({job: {id: 'new-job-id-2', url: '', outputDir: '/tmp', status: 'running', createdAt: '', updatedAt: ''}}))

		await qs.resume('r-2')

		expect(ds.start).toHaveBeenCalledOnce()
		const callArg = ds.start.mock.calls[0][0] as {tempDir?: string}
		expect(callArg.tempDir).toBeUndefined()
	})
})

describe('pauseAll', () => {
	it('pauses all running items', async () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'a', status: 'running', lastJobId: 'job-a'}), makeItem({id: 'b', status: 'running', lastJobId: 'job-b'}), makeItem({id: 'c', status: 'pending'})])

		ds.pause.mockResolvedValue(ok({paused: true, tempDir: '/tmp/x'}))
		await qs.pauseAll()

		expect(qs.snapshot().find(i => i.id === 'a')?.status).toBe('paused-active')
		expect(qs.snapshot().find(i => i.id === 'b')?.status).toBe('paused-active')
		expect(qs.snapshot().find(i => i.id === 'c')?.status).toBe('pending') // untouched
	})

	it('continues pausing remaining items when one fails', async () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'a', status: 'running', lastJobId: 'job-a'}), makeItem({id: 'b', status: 'running', lastJobId: 'job-b'})])

		let callCount = 0
		ds.pause = vi.fn().mockImplementation(() => {
			callCount++
			if (callCount === 1) return Promise.resolve(fail(createAppError('unknown', 'pause failed')))
			return Promise.resolve(ok({paused: true, tempDir: '/tmp/y'}))
		})

		await qs.pauseAll()

		expect(qs.snapshot().find(i => i.id === 'a')?.status).toBe('running') // failed, stays running
		expect(qs.snapshot().find(i => i.id === 'b')?.status).toBe('paused-active')
	})

	it('continues pausing remaining items when one throws', async () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'a', status: 'running', lastJobId: 'job-a'}), makeItem({id: 'b', status: 'running', lastJobId: 'job-b'})])

		let callCount = 0
		ds.pause = vi.fn().mockImplementation(() => {
			callCount++
			if (callCount === 1) return Promise.reject(new Error('unexpected throw'))
			return Promise.resolve(ok({paused: true, tempDir: '/tmp/z'}))
		})

		await qs.pauseAll()

		expect(qs.snapshot().find(i => i.id === 'a')?.status).toBe('running')
		expect(qs.snapshot().find(i => i.id === 'b')?.status).toBe('paused-active')
	})

	it('reports which item failed to pause and why, keeping its error kind', async () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'a', status: 'running', lastJobId: 'job-a'}), makeItem({id: 'b', status: 'running', lastJobId: 'job-b'}), makeItem({id: 'c', status: 'pending'})])
		ds.pause = vi.fn().mockImplementation((jobId: string) => Promise.resolve(jobId === 'job-a' ? fail(createAppError('ipc', 'pause failed')) : ok({paused: true, tempDir: '/tmp/y'})))

		const outcome = await qs.pauseAll()

		expect(outcome).toEqual({scheduler: 'paused', done: ['b'], failed: [{itemId: 'a', error: expect.objectContaining({code: 'ipc', message: 'pause failed'})}]})
	})

	it('reports an item whose pause threw as failed with the unknown kind', async () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'a', status: 'running', lastJobId: 'job-a'})])
		ds.pause = vi.fn().mockRejectedValue(new Error('unexpected throw'))

		const outcome = await qs.pauseAll()

		expect(outcome).toEqual({scheduler: 'paused', done: [], failed: [{itemId: 'a', error: expect.objectContaining({code: 'unknown', message: 'unexpected throw'})}]})
	})

	it('reports an item whose pause found no live download as failed, not done', async () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'a', status: 'running', lastJobId: 'job-a'})])
		ds.pause.mockResolvedValue(ok({paused: false}))

		const outcome = await qs.pauseAll()

		expect(qs.snapshot().find(i => i.id === 'a')?.status).toBe('running')
		expect(outcome).toEqual({scheduler: 'paused', done: [], failed: [{itemId: 'a', error: expect.objectContaining({code: 'validation'})}]})
	})

	it('reports the scheduler as it ends, so a resume landing mid-pause reads running', async () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'a', status: 'running', lastJobId: 'job-a'})])
		let release: () => void = () => undefined
		ds.pause.mockReturnValue(new Promise(resolve => (release = () => resolve(ok({paused: true, tempDir: '/tmp/a'})))))

		const pausing = qs.pauseAll()
		await qs.resumeAll()
		release()
		const outcome = await pausing

		expect(outcome.scheduler).toBe('running')
	})
})

describe('resumeAll', () => {
	it('reports every held and paused-active item it moved back to pending', async () => {
		const {qs} = makeService()
		qs.add([makeItem({id: 'held', status: 'paused-held'}), makeItem({id: 'active', status: 'paused-active', lastJobId: 'job-active', tempDir: '/tmp/a'}), makeItem({id: 'done', status: 'done'})])

		const outcome = await qs.resumeAll()

		expect(outcome).toEqual({scheduler: 'running', done: ['held', 'active'], failed: []})
	})
})

describe('QueueService — POST_DOWNLOAD_PHASES progress gate', () => {
	// Helper: build a phase-patch status event (downloadingMedia / mergingFormats / etc.)
	// Mirrors consumeStatusEvent's non-terminal `stage` path that hits the
	// `commit({kind:'patch'})` branch in QueueService.
	function phaseStatus(jobId: string, statusKey: 'mergingFormats' | 'embeddingMetadata' | 'movingFiles' | 'extractingAudio' | 'convertingVideo' | 'downloadingMedia'): StatusEvent {
		return {jobId, stage: 'download', statusKey, at: new Date().toISOString()}
	}

	it('drops progress arriving while item is in mergingFormats phase', () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1'})])

		// Bring item into a download phase first, then transition to merging.
		ds.emit('status', phaseStatus('job-1', 'downloadingMedia'))
		ds.emit('progress', progressEvent('job-1', 50)) // accepted
		qs.flushPendingProgressForTests()
		expect(qs.snapshot()[0].progressPercent).toBeCloseTo(50, 1)

		ds.emit('status', phaseStatus('job-1', 'mergingFormats'))
		expect(qs.snapshot()[0].lastStatus?.key).toBe('mergingFormats')

		// Stale [download] line yt-dlp may emit after Merger — must NOT overwrite
		// lastStatus or repopulate progressDetail. progressPercent monotonic so
		// the new percent is also irrelevant; the key invariant is that the merge
		// label survives.
		ds.emit('progress', progressEvent('job-1', 60))
		qs.flushPendingProgressForTests()
		expect(qs.snapshot()[0].lastStatus?.key).toBe('mergingFormats')
		expect(qs.snapshot()[0].progressDetail).toBeNull()
	})

	it('drops progress in every post-download phase (embeddingMetadata, movingFiles, extractingAudio, convertingVideo)', () => {
		for (const phase of ['embeddingMetadata', 'movingFiles', 'extractingAudio', 'convertingVideo'] as const) {
			const {qs, ds} = makeService()
			qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1'})])
			ds.emit('status', phaseStatus('job-1', phase))
			ds.emit('progress', progressEvent('job-1', 70))
			qs.flushPendingProgressForTests()
			expect(qs.snapshot()[0].lastStatus?.key, `phase=${phase}`).toBe(phase)
		}
	})

	it('allows progress during downloadingMedia phase (sanity)', () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1'})])
		ds.emit('status', phaseStatus('job-1', 'downloadingMedia'))
		ds.emit('progress', progressEvent('job-1', 30))
		qs.flushPendingProgressForTests()
		expect(qs.snapshot()[0].progressPercent).toBeCloseTo(30, 1)
	})

	it('does not display 100% from progress while the item is still running', () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1'})])
		ds.emit('status', phaseStatus('job-1', 'downloadingMedia'))

		ds.emit('progress', {jobId: 'job-1', percent: 100, line: '[yt-dlp-bridge:progress] {"progress":{"status": "finished", "downloaded_bytes": 251658240, "total_bytes": 251658240},"format_id":"18"}', at: new Date().toISOString()} satisfies ProgressEvent)
		qs.flushPendingProgressForTests()

		const [running] = qs.snapshot()
		expect(running.status).toBe('running')
		expect(running.progressPercent).toBeLessThan(100)

		ds.emit('status', doneStatus('job-1'))
		const [done] = qs.snapshot()
		expect(done.status).toBe('done')
		expect(done.progressPercent).toBe(100)
	})
})

describe('QueueService — progress coalescing', () => {
	it('multiple progress events flush as a single updated emit', () => {
		vi.useFakeTimers()
		try {
			const {qs, ds} = makeService()
			qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1'})])
			// Drain the synchronous `started` + `add` updated emits before counting.
			const updates: {item: {id: string; progressPercent: number}}[] = []
			qs.on('updated', (e: {item: {id: string; progressPercent: number}}) => updates.push(e))

			ds.emit('progress', progressEvent('job-1', 10))
			ds.emit('progress', progressEvent('job-1', 30))
			ds.emit('progress', progressEvent('job-1', 50))
			ds.emit('progress', progressEvent('job-1', 70))

			// Nothing emitted yet — all four buffered.
			expect(updates).toHaveLength(0)

			vi.advanceTimersByTime(100)

			// One coalesced emit carrying the latest state (highest monotonic percent).
			expect(updates).toHaveLength(1)
			expect(updates[0].item.progressPercent).toBeCloseTo(70, 1)
		} finally {
			vi.useRealTimers()
		}
	})

	it('transition during pending progress drops the stale buffered progress', () => {
		vi.useFakeTimers()
		try {
			const {qs, ds} = makeService()
			qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1'})])
			const updates: {item: {id: string; status: string; progressPercent: number}}[] = []
			qs.on('updated', (e: {item: {id: string; status: string; progressPercent: number}}) => updates.push(e))

			ds.emit('progress', progressEvent('job-1', 47)) // buffered
			// Transition fires immediately and clears the buffer.
			ds.emit('status', {jobId: 'job-1', stage: 'done', statusKey: 'complete', at: new Date().toISOString()})
			expect(updates).toHaveLength(1)
			expect(updates[0].item.status).toBe('done')

			// Pending progress was dropped — no late flush firing the stale 47%.
			vi.advanceTimersByTime(200)
			expect(updates).toHaveLength(1)
		} finally {
			vi.useRealTimers()
		}
	})
})

// A rate is a reading, not queue state: QueueTransferBridge keeps it, so there
// is no speed-shaped field on a QueueItem for a save to carry to disk.
describe('QueueService — transfer rates stay out of the queue', () => {
	const RATE_FIELDS = ['speedBps', 'etaSeconds', 'speedBytesPerSecond', 'transfer', 'queueTransfers']

	it('a progress event carrying a rate leaves the row and the saved queue without one', async () => {
		vi.useFakeTimers()
		const store = fakeStore()
		try {
			const ds = new FakeDownloadService()
			const qs = new QueueService(store, ds as unknown as DownloadService)
			qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1'})])

			ds.emit('progress', {...progressEvent('job-1', 42), speedBps: 1_048_576, etaSeconds: 7})
			vi.advanceTimersByTime(100)

			const [item] = qs.snapshot()
			expect(item.progressPercent).toBeCloseTo(42, 1)
			for (const field of RATE_FIELDS) expect(item).not.toHaveProperty(field)
			for (const call of vi.mocked(store.save).mock.calls) {
				for (const saved of call[0] as {id: string}[]) {
					for (const field of RATE_FIELDS) expect(saved).not.toHaveProperty(field)
				}
			}
		} finally {
			vi.useRealTimers()
		}
	})

	it('the snapshot the renderer hydrates from carries no rate either', () => {
		const {qs, ds} = makeService()
		qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1'})])

		ds.emit('progress', {...progressEvent('job-1', 10), speedBps: 2_000, etaSeconds: 3})
		qs.flushPendingProgressForTests()

		expect(Object.keys(qs.snapshotPayload())).toEqual(['items', 'schedulerPaused'])
		for (const field of RATE_FIELDS) expect(qs.snapshotPayload().items[0]).not.toHaveProperty(field)
	})
})

describe('QueueService — bulk persist coalescing', () => {
	it('cancelAll persists once regardless of item count', async () => {
		const store = fakeStore()
		const saveSpy = vi.mocked(store.save)
		const ds = new FakeDownloadService()
		const qs = new QueueService(store, ds as unknown as DownloadService)
		const items = Array.from({length: 50}, (_, i) => makeItem({id: `q-${i}`, status: 'pending'}))
		qs.add(items)
		const baselineCalls = saveSpy.mock.calls.length // add() persists once

		await qs.cancel(null)

		// Exactly one persist for the entire sweep — not 50.
		expect(saveSpy.mock.calls.length - baselineCalls).toBe(1)
		// All items cancelled.
		expect(qs.snapshot().every(i => i.status === 'cancelled')).toBe(true)
	})

	it('cancelAll cleans preserved resume temp dirs on pending retried items', async () => {
		const outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-resume-cancel-all-'))
		const tempDir = path.join(outputDir, '.creelbox-temp', 'pending-resume')
		await fs.mkdir(tempDir, {recursive: true})
		await fs.writeFile(path.join(tempDir, 'video.part'), 'partial')
		const pending = makeItem({id: 'pending-resume', outputDir, status: 'pending', resumeContext: {...RESUME_CONTEXT, tempDir}})
		const store = createFakeQueueStore({initialItems: [pending], schedulerPaused: true})
		const ds = new FakeDownloadService()
		ds.cancel.mockResolvedValue(ok({cancelled: false}))
		const qs = new QueueService(store, ds as unknown as DownloadService)
		await qs.init()

		const result = await qs.cancel(null)

		expect(result.ok).toBe(true)
		expect(qs.snapshot()[0].status).toBe('cancelled')
		await expect(fs.access(tempDir)).rejects.toThrow()
		await fs.rm(outputDir, {recursive: true, force: true})
	})

	it.each(['cancel', 'remove', 'cancelAll'] as const)('%s cleans a paused row tempDir even without resumeContext after restart', async action => {
		const outputDir = await fs.mkdtemp(path.join(os.tmpdir(), `creelbox-paused-${action}-`))
		const tempDir = path.join(outputDir, '.creelbox-temp', 'job1abcd')
		await fs.mkdir(tempDir, {recursive: true})
		await fs.writeFile(path.join(tempDir, 'video.part'), 'partial')
		const paused = makeItem({id: 'paused-item', outputDir, status: 'paused-active', tempDir, lastJobId: undefined})
		const store = createFakeQueueStore({initialItems: [paused], schedulerPaused: true})
		const ds = new FakeDownloadService()
		ds.cancel.mockResolvedValue(ok({cancelled: false}))
		const qs = new QueueService(store, ds as unknown as DownloadService)
		await qs.init()

		const result = action === 'cancel' ? await qs.cancel('paused-item') : action === 'remove' ? await qs.remove('paused-item') : await qs.cancel(null)

		expect(result.ok).toBe(true)
		if (action === 'remove') {
			await expect(fs.access(tempDir)).resolves.toBeUndefined()
			await qs.flushPendingCleanups()
		}
		await expect(fs.access(tempDir)).rejects.toThrow()
		await fs.rm(outputDir, {recursive: true, force: true})
	})

	it('clearCompleted persists once regardless of item count', async () => {
		const store = fakeStore()
		const saveSpy = vi.mocked(store.save)
		const ds = new FakeDownloadService()
		const qs = new QueueService(store, ds as unknown as DownloadService)
		const items = Array.from({length: 30}, (_, i) => makeItem({id: `q-${i}`, status: 'done'}))
		qs.add(items)
		await qs.flushSaves()
		const baselineCalls = saveSpy.mock.calls.length

		await qs.clearCompleted()
		await qs.flushSaves()

		expect(saveSpy.mock.calls.length - baselineCalls).toBe(1)
		expect(qs.snapshot()).toHaveLength(0)
	})

	it('clearCompleted with no eligible items persists once at bulk exit', async () => {
		const store = fakeStore()
		const saveSpy = vi.mocked(store.save)
		const ds = new FakeDownloadService()
		const qs = new QueueService(store, ds as unknown as DownloadService)
		qs.add([makeItem({id: 'q-1', status: 'pending'})])
		await qs.flushSaves()
		const baselineCalls = saveSpy.mock.calls.length

		await qs.clearCompleted()
		await qs.flushSaves()

		expect(saveSpy.mock.calls.length - baselineCalls).toBe(1)
	})

	it('remove cleans preserved resume temp dir', async () => {
		const {qs} = makeService()
		const outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-resume-remove-'))
		const tempDir = path.join(outputDir, '.creelbox-temp', 'remove-resume')
		await fs.mkdir(tempDir, {recursive: true})
		await fs.writeFile(path.join(tempDir, 'video.part'), 'partial')
		qs.add([makeItem({id: 'remove-resume', outputDir, status: 'error', error: {kind: 'network', raw: 'fail'}, resumeContext: {...RESUME_CONTEXT, tempDir}})])

		const result = await qs.remove('remove-resume')

		expect(result.ok).toBe(true)
		await expect(fs.access(tempDir)).resolves.toBeUndefined()
		await qs.flushPendingCleanups()
		await expect(fs.access(tempDir)).rejects.toThrow()
		await fs.rm(outputDir, {recursive: true, force: true})
	})

	it('remove cancels paused-active download before removing row', async () => {
		const {qs, ds} = makeService()
		ds.cancel.mockResolvedValue(ok({cancelled: true}))
		qs.add([makeItem({id: 'remove-paused-active', status: 'paused-active', lastJobId: 'paused-job-1', tempDir: '/tmp/paused-job-1'})])

		const result = await qs.remove('remove-paused-active')

		expect(result.ok).toBe(true)
		// Its partial files wait for the end of the undo time.
		expect(ds.cancel).toHaveBeenCalledWith('paused-job-1', {keepParkedFiles: true})
		expect(qs.snapshot()).toHaveLength(0)
	})

	it('remove still completes when resume temp cleanup fails', async () => {
		const cleanupSpy = vi.spyOn(QueueResumeLifecycle, 'cleanupResumeContext').mockRejectedValueOnce(new Error('cleanup failed'))
		try {
			const {qs} = makeService()
			qs.add([makeItem({id: 'remove-cleanup-fails', status: 'error', error: {kind: 'network', raw: 'fail'}, resumeContext: RESUME_CONTEXT})])

			const result = await qs.remove('remove-cleanup-fails')

			expect(result.ok).toBe(true)
			expect(qs.snapshot()).toHaveLength(0)
		} finally {
			cleanupSpy.mockRestore()
		}
	})

	it('clearCompleted keeps failed items and clearFailedAndCancelled cleans their preserved resume temp dirs', async () => {
		const {qs} = makeService()
		const outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-resume-clear-'))
		const tempDir = path.join(outputDir, '.creelbox-temp', 'clear-resume')
		await fs.mkdir(tempDir, {recursive: true})
		await fs.writeFile(path.join(tempDir, 'video.part'), 'partial')
		qs.add([makeItem({id: 'clear-resume', outputDir, status: 'error', error: {kind: 'network', raw: 'fail'}, resumeContext: {...RESUME_CONTEXT, tempDir}})])

		const doneResult = await qs.clearCompleted()
		expect(doneResult.ok).toBe(true)
		expect(qs.snapshot()).toHaveLength(1)
		await expect(fs.access(tempDir)).resolves.toBeUndefined()

		const result = await qs.clearFailedAndCancelled()
		expect(result.ok).toBe(true)
		expect(qs.snapshot()).toHaveLength(0)
		// Preserved during Undo window until flushed or expired
		await expect(fs.access(tempDir)).resolves.toBeUndefined()
		await qs.flushPendingCleanups()
		await expect(fs.access(tempDir)).rejects.toThrow()
		await fs.rm(outputDir, {recursive: true, force: true})
	})

	it('undoRemove restores cleared rows at their original index and cancels deferred temp-dir cleanup', async () => {
		const {qs} = makeService()
		const outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-undo-'))
		const tempDir = path.join(outputDir, '.creelbox-temp', 'u-row')
		await fs.mkdir(tempDir, {recursive: true})
		await fs.writeFile(path.join(tempDir, 'video.part'), 'partial')
		qs.add([makeItem({id: 'stay-0', status: 'done'}), makeItem({id: 'u-row', outputDir, status: 'paused-active', tempDir}), makeItem({id: 'stay-2', status: 'done'})])

		const removed = await qs.remove('u-row')
		expect(removed.ok).toBe(true)
		expect(qs.snapshot().map(i => i.id)).toEqual(['stay-0', 'stay-2'])
		await expect(fs.access(tempDir)).resolves.toBeUndefined()

		const undoId = removed.ok ? removed.data.undoId : undefined
		expect(undoId).toBeTruthy()
		const restored = qs.undoRemove(undoId!)
		expect(restored.ok && restored.data.restored).toBe(1)
		expect(qs.snapshot().map(i => i.id)).toEqual(['stay-0', 'u-row', 'stay-2'])

		await qs.flushPendingCleanups()
		await expect(fs.access(tempDir)).resolves.toBeUndefined()
		await fs.rm(outputDir, {recursive: true, force: true})
	})
})

describe('QueueService — playlist lists nothing needs', () => {
	function makePlaylistService() {
		const removed: string[] = []
		const manifestStore = {get: () => null, remove: async (groupId: string) => void removed.push(groupId)}
		const qs = new QueueService(fakeStore(), new FakeDownloadService() as unknown as DownloadService, 1, 4, {manifestStore: manifestStore as never, writeM3u: async () => undefined})
		qs.add([makeItem({id: 'a', status: 'done', playlistGroupId: 'g-1'}), makeItem({id: 'b', status: 'done', playlistGroupId: 'g-1'}), makeItem({id: 'c', status: 'cancelled', playlistGroupId: 'g-2'})])
		return {qs, removed}
	}

	it('forgets a playlist once its last item has left the queue and the undo time is over', async () => {
		const {qs, removed} = makePlaylistService()

		await qs.remove('a')
		await qs.flushPendingCleanups()
		expect(removed).toEqual([])

		await qs.remove('b')
		expect(removed).toEqual([])
		await qs.flushPendingCleanups()
		expect(removed).toEqual(['g-1'])
	})

	// Each removal has its own undo time; the later one can still bring its row back.
	it('keeps a playlist while an undo can bring one of its items back', async () => {
		vi.useFakeTimers()
		try {
			const {qs, removed} = makePlaylistService()
			await qs.remove('a')
			await vi.advanceTimersByTimeAsync(DEFAULT_UNDO_WINDOW_MS - 1)
			const last = await qs.remove('b')
			await vi.advanceTimersByTimeAsync(1)
			expect(removed).toEqual([])

			expect(last.ok && last.data.undoId && qs.undoRemove(last.data.undoId)).toMatchObject({ok: true, data: {restored: 1}})
			await vi.advanceTimersByTimeAsync(DEFAULT_UNDO_WINDOW_MS)
			expect(removed).toEqual([])
		} finally {
			vi.useRealTimers()
		}
	})
})

describe('QueueService — playlist M3U write gate (writeM3u opt-out)', () => {
	function makePlaylistService() {
		const ds = new FakeDownloadService()
		const writeM3u = vi.fn().mockResolvedValue(undefined)
		const manifestStore = {get: vi.fn().mockReturnValue({playlistGroupId: 'g-1', playlistTitle: 'P', outputDir: '/tmp', items: []})}
		const qs = new QueueService(fakeStore(), ds as unknown as DownloadService, 1, 4, {manifestStore: manifestStore as never, writeM3u})
		return {qs, ds, writeM3u}
	}

	const flush = (): Promise<void> => new Promise(r => setTimeout(r, 0))

	it('playlist item finishing with writeM3u !== false writes the M3U', async () => {
		const {qs, ds, writeM3u} = makePlaylistService()
		qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1', playlistGroupId: 'g-1', writeM3u: true})])

		ds.emit('status', doneStatus('job-1'))
		await flush()

		expect(writeM3u).toHaveBeenCalledTimes(1)
	})

	it('playlist item finishing with writeM3u === false does NOT write the M3U', async () => {
		const {qs, ds, writeM3u} = makePlaylistService()
		qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1', playlistGroupId: 'g-1', writeM3u: false})])

		ds.emit('status', doneStatus('job-1'))
		await flush()

		expect(writeM3u).not.toHaveBeenCalled()
	})

	// The rest of a playlist can be sent to another folder, for example when the
	// first disk is full. A playlist file lists the files beside it.
	it('writes the playlist file into the folder the item was saved in', async () => {
		const {qs, ds, writeM3u} = makePlaylistService()
		qs.add([makeItem({id: 'q-1', status: 'running', lastJobId: 'job-1', outputDir: '/tmp', playlistGroupId: 'g-1', writeM3u: true}), makeItem({id: 'q-2', url: 'https://youtu.be/moved', status: 'running', lastJobId: 'job-2', outputDir: '/other', playlistGroupId: 'g-1', writeM3u: true})])

		ds.emit('status', doneStatus('job-1'))
		ds.emit('status', doneStatus('job-2'))
		await flush()

		expect(writeM3u.mock.calls.map(([manifest]) => manifest.outputDir)).toEqual(['/tmp', '/other'])
	})
})
