// @vitest-environment node
//
// The scheduler's spawn when a row names a parked job (Resume All) or is paused
// while its start is in flight: the branches the mock-mode integration tests in
// tests/integration/queue-pause-resume.test.ts cannot reach.

import {describe, expect, it, vi} from 'vite-plus/test'
import {EventEmitter} from 'node:events'
import {mkdtemp, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {QueueService} from '@main/services/QueueService.js'
import type {DownloadService} from '@main/services/DownloadService.js'
import {createFakeQueueStore} from '../helpers/fakeQueueStore.js'
import {queueItemSchema} from '@shared/queueItemSchema.js'
import {ok, type Result} from '@shared/result.js'
import type {StartDownloadOutput} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'

class FakeDownloadService extends EventEmitter {
	start = vi.fn()
	cancel = vi.fn().mockResolvedValue(ok({cancelled: true}))
	pause = vi.fn().mockResolvedValue(ok({paused: true, tempDir: '/tmp/x'}))
	resume = vi.fn()
}

function jobResult(jobId: string): Result<StartDownloadOutput> {
	return ok({job: {id: jobId, url: '', outputDir: '/tmp', status: 'running', createdAt: '', updatedAt: ''}})
}

function makeService() {
	const ds = new FakeDownloadService()
	const store = createFakeQueueStore()
	const qs = new QueueService(store, ds as unknown as DownloadService)
	return {qs, ds}
}

// A row Resume All moved back to pending: it still names the job it parked.
async function parkedRowResumed(qs: QueueService, ds: FakeDownloadService): Promise<void> {
	ds.start.mockResolvedValueOnce(jobResult('job-1'))
	qs.add([makeItem({id: 'a', status: 'pending'})])
	await vi.waitFor(() => expect(qs.snapshot()[0]?.status).toBe('running'))
	await qs.pauseAll()
	expect(qs.snapshot()[0]).toMatchObject({status: 'paused-active', lastJobId: 'job-1'})
	await qs.resumeAll()
}

describe('spawn of a row that names a parked job', () => {
	it('fails the row when resuming its parked job fails, without starting another', async () => {
		const {qs, ds} = makeService()
		ds.resume.mockResolvedValue({ok: false, error: {code: 'download', message: 'boom'}})
		await parkedRowResumed(qs, ds)
		await vi.waitFor(() => expect(qs.snapshot()[0]?.status).toBe('error'))
		expect(ds.start).toHaveBeenCalledOnce()
	})

	it('puts the row back to paused when its job is still pausing, without starting another', async () => {
		const {qs, ds} = makeService()
		ds.resume.mockResolvedValue(ok({resumed: false, jobLive: true}))
		await parkedRowResumed(qs, ds)
		await vi.waitFor(() => expect(qs.snapshot()[0]?.status).toBe('paused-active'))
		expect(qs.snapshot()[0]?.lastJobId).toBe('job-1')
		expect(ds.start).toHaveBeenCalledOnce()

		// The spawn has ended: a later resume runs again.
		ds.resume.mockResolvedValue(ok({resumed: true}))
		expect((await qs.resume('a')).ok).toBe(true)
		expect(qs.snapshot()[0]?.status).toBe('running')
	})

	it('leaves a row cancelled during the resume alone, and starts nothing', async () => {
		const {qs, ds} = makeService()
		let answer: (value: unknown) => void = () => undefined
		ds.resume.mockReturnValue(new Promise(res => (answer = res)))
		await parkedRowResumed(qs, ds)
		await vi.waitFor(() => expect(ds.resume).toHaveBeenCalledOnce())

		await qs.cancel('a')
		expect(ds.cancel).toHaveBeenCalledWith('job-1')
		answer(ok({resumed: false}))
		await vi.waitFor(() => expect(qs.snapshot()[0]?.status).toBe('cancelled'))
		expect(ds.start).toHaveBeenCalledOnce()

		// Its spawn has ended and freed the slot.
		ds.start.mockResolvedValueOnce(jobResult('job-2'))
		qs.add([makeItem({id: 'b', status: 'pending'})])
		await vi.waitFor(() => expect(qs.snapshot().find(i => i.id === 'b')?.status).toBe('running'))
	})
})

describe('spawn of a row paused while its parked job is being resumed', () => {
	// Resume All is resuming the row's parked job; the user pauses the row before it returns.
	async function pausedDuringResume(qs: QueueService, ds: FakeDownloadService): Promise<(value: unknown) => void> {
		let answer: (value: unknown) => void = () => undefined
		ds.resume.mockReturnValueOnce(new Promise(res => (answer = res)))
		await parkedRowResumed(qs, ds)
		await vi.waitFor(() => expect(ds.resume).toHaveBeenCalledOnce())
		expect((await qs.pause('a')).ok).toBe(true)
		expect(qs.snapshot()[0]).toMatchObject({status: 'paused-held', lastJobId: 'job-1'})
		return answer
	}

	it('keeps the row on its parked job when that job was still pausing, so a later resume continues it', async () => {
		const {qs, ds} = makeService()
		const answer = await pausedDuringResume(qs, ds)
		answer(ok({resumed: false, jobLive: true}))
		await vi.waitFor(() => expect(qs.snapshot()[0]?.status).toBe('paused-active'))
		expect(qs.snapshot()[0]).toMatchObject({lastJobId: 'job-1', tempDir: '/tmp/x'})

		ds.resume.mockResolvedValue(ok({resumed: true}))
		expect((await qs.resume('a')).ok).toBe(true)
		expect(ds.resume).toHaveBeenLastCalledWith('job-1', {explicit: false})
		expect(qs.snapshot()[0]).toMatchObject({status: 'running', lastJobId: 'job-1'})
		expect(ds.start).toHaveBeenCalledOnce()
	})

	it('fails the row when resuming its parked job failed, rather than leave it paused', async () => {
		const {qs, ds} = makeService()
		const answer = await pausedDuringResume(qs, ds)
		answer({ok: false, error: {code: 'download', message: 'boom'}})
		await vi.waitFor(() => expect(qs.snapshot()[0]?.status).toBe('error'))
		expect(ds.start).toHaveBeenCalledOnce()
	})

	it.each([
		['Resume', (qs: QueueService) => qs.resume('a')],
		['Resume All', (qs: QueueService) => qs.resumeAll()]
	])('resumes the parked job when %s lands before the first resume returns', async (_command, resumeRow) => {
		const {qs, ds} = makeService()
		const answer = await pausedDuringResume(qs, ds)
		await resumeRow(qs)
		expect(qs.snapshot()[0]).toMatchObject({status: 'pending', lastJobId: 'job-1', tempDir: '/tmp/x'})

		answer(ok({resumed: true}))
		await vi.waitFor(() => expect(qs.snapshot()[0]?.status).toBe('running'))
		expect(qs.snapshot()[0]?.lastJobId).toBe('job-1')
		expect(ds.start).toHaveBeenCalledOnce()
	})
})

describe('spawn of a row paused while it was starting', () => {
	it('keeps tracking the job when it ended before it could be parked', async () => {
		const {qs, ds} = makeService()
		let started: (value: Result<StartDownloadOutput>) => void = () => undefined
		ds.start.mockReturnValueOnce(new Promise(res => (started = res)))
		ds.pause.mockResolvedValue(ok({paused: false}))
		qs.add([makeItem({id: 'a', status: 'pending'})])
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledOnce())

		await qs.pause('a')
		started(jobResult('job-1'))
		await vi.waitFor(() => expect(ds.pause).toHaveBeenCalledWith('job-1'))
		// The row names the job, so the job's own end (done or failed) still reaches it.
		expect(qs.snapshot()[0]).toMatchObject({status: 'paused-active', lastJobId: 'job-1'})
		ds.emit('status', {jobId: 'job-1', stage: 'error', statusKey: 'unknownStartupFailure', error: {kind: 'unknown', raw: 'gone'}, at: new Date().toISOString()})
		expect(qs.snapshot()[0]?.status).toBe('error')
	})
})

describe('spawn of a retry that fails to start', () => {
	it('keeps the partial files on the row, in a form the queue file accepts', async () => {
		const {qs, ds} = makeService()
		ds.start.mockResolvedValue({ok: false, error: {code: 'download', message: 'preflight failed'}})
		const resumeContext = {kind: 'media-retry' as const, tempDir: '/tmp/.creelbox-temp/partial', reason: 'media-transfer' as const, failureKind: 'network' as const}
		qs.add([makeItem({id: 'a', status: 'pending', resumeContext})])
		await vi.waitFor(() => expect(qs.snapshot()[0]?.status).toBe('error'))

		const row = qs.snapshot()[0]
		expect(row?.error).toEqual({kind: 'unknown', raw: 'preflight failed'})
		expect(row?.resumeContext).toEqual({kind: 'media-retry', tempDir: '/tmp/.creelbox-temp/partial', reason: 'media-transfer', failureKind: 'unknown'})
		expect(queueItemSchema.safeParse(row).error?.issues ?? []).toEqual([])
	})
})

describe('resume of a row paused before a restart', () => {
	it('starts one job when Resume is pressed again before the first start is through', async () => {
		const {qs, ds} = makeService()
		const tempDir = await mkdtemp(join(tmpdir(), 'creelbox-resume-twice-'))
		let started: (value: Result<StartDownloadOutput>) => void = () => undefined
		ds.start.mockReturnValueOnce(new Promise(res => (started = res))).mockResolvedValue(jobResult('job-2'))
		qs.add([makeItem({id: 'a', status: 'paused-active', tempDir})])

		const presses = [qs.resume('a'), qs.resume('a')]
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalled())
		presses.push(qs.resume('a'))
		started(jobResult('job-1'))
		expect((await Promise.all(presses)).every(result => result.ok)).toBe(true)

		expect(ds.start).toHaveBeenCalledOnce()
		expect(ds.cancel).not.toHaveBeenCalled()
		expect(qs.snapshot()[0]).toMatchObject({status: 'running', lastJobId: 'job-1'})
		await rm(tempDir, {recursive: true, force: true})
	})

	it('keeps the partial files for a retry when the start fails', async () => {
		const {qs, ds} = makeService()
		const tempDir = await mkdtemp(join(tmpdir(), 'creelbox-resume-fail-'))
		ds.start.mockResolvedValue({ok: false, error: {code: 'download', message: 'preflight failed'}})
		qs.add([makeItem({id: 'a', status: 'paused-active', tempDir})])

		await qs.resume('a')
		expect(qs.snapshot()[0]).toMatchObject({status: 'error', resumeContext: {kind: 'media-retry', tempDir, reason: 'media-transfer', failureKind: 'unknown'}})
		expect(queueItemSchema.safeParse(qs.snapshot()[0]).error?.issues ?? []).toEqual([])
		await rm(tempDir, {recursive: true, force: true})
	})
})

describe('spawn of a row that is one item of a post', () => {
	it('starts the job with the item it stands for', async () => {
		const {qs, ds} = makeService()
		ds.start.mockResolvedValue(jobResult('job-1'))
		qs.add([makeItem({id: 'a', status: 'pending', url: 'https://www.instagram.com/p/post/', sourceItem: {index: 2, id: 'media-2'}})])
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledOnce())
		expect(ds.start.mock.calls[0]?.[0]).toMatchObject({sourceItem: {index: 2, id: 'media-2'}})
		expect(ds.start.mock.calls[0]?.[0]).not.toHaveProperty('probeInfoJsonPath')
	})

	it('names no item for an ordinary row', async () => {
		const {qs, ds} = makeService()
		ds.start.mockResolvedValue(jobResult('job-1'))
		qs.add([makeItem({id: 'a', status: 'pending'})])
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledOnce())
		expect(ds.start.mock.calls[0]?.[0]).not.toHaveProperty('sourceItem')
	})
})
