// @vitest-environment node

import {describe, expect, it, vi} from 'vite-plus/test'
import {EventEmitter} from 'node:events'
import {QueueService} from '@main/services/QueueService.js'
import type {DownloadService} from '@main/services/DownloadService.js'
import {createFakeQueueStore} from '../helpers/fakeQueueStore.js'
import {fail, ok} from '@shared/result.js'
import {NORMAL_LANE_CAP, PRIORITY_LANE_HEADROOM} from '@shared/constants.js'
import {makeItem} from '../shared/fixtures.js'

class FakeDownloadService extends EventEmitter {
	start = vi.fn()
	cancel = vi.fn()
	pause = vi.fn()
	resume = vi.fn()
	setMaxConcurrent = vi.fn()
}

function fakeStore() {
	return createFakeQueueStore()
}

function makeService() {
	const ds = new FakeDownloadService()
	const qs = new QueueService(fakeStore(), ds as unknown as DownloadService)
	return {qs, ds}
}

function jobResult(jobId = 'job-1') {
	return ok({job: {id: jobId, url: '', outputDir: '/tmp', status: 'running', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()}})
}

describe('QueueService — configurable concurrency', () => {
	it('defaults to one normal-lane download at a time', async () => {
		const {qs, ds} = makeService()
		ds.start.mockResolvedValue(jobResult())

		qs.add([makeItem({id: 'a', status: 'pending'}), makeItem({id: 'b', status: 'pending'}), makeItem({id: 'c', status: 'pending'})])

		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledTimes(NORMAL_LANE_CAP))
	})

	it('spawns up to the configured limit', async () => {
		const {qs, ds} = makeService()
		ds.start.mockResolvedValue(jobResult())
		qs.setConcurrentDownloads(3)

		qs.add([makeItem({id: 'a', status: 'pending'}), makeItem({id: 'b', status: 'pending'}), makeItem({id: 'c', status: 'pending'}), makeItem({id: 'd', status: 'pending'})])

		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledTimes(3))
	})

	it('raising the limit mid-queue starts waiting items without a restart', async () => {
		const {qs, ds} = makeService()
		ds.start.mockResolvedValue(jobResult())

		qs.add([makeItem({id: 'a', status: 'pending'}), makeItem({id: 'b', status: 'pending'}), makeItem({id: 'c', status: 'pending'})])
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledTimes(1))

		qs.setConcurrentDownloads(3)
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledTimes(3))
	})

	it('lowering the limit never kills a running download', async () => {
		const {qs, ds} = makeService()
		ds.start.mockResolvedValue(jobResult())
		qs.setConcurrentDownloads(3)

		qs.add([makeItem({id: 'a', status: 'pending'}), makeItem({id: 'b', status: 'pending'}), makeItem({id: 'c', status: 'pending'})])
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledTimes(3))

		qs.setConcurrentDownloads(1)
		expect(ds.cancel).not.toHaveBeenCalled()
		expect(qs.snapshot().filter(item => item.status === 'running')).toHaveLength(3)
	})

	it('keeps priority headroom above the configured limit', async () => {
		const {qs, ds} = makeService()
		ds.start.mockResolvedValue(jobResult())
		qs.setConcurrentDownloads(2)

		const normals = [makeItem({id: 'a', status: 'pending'}), makeItem({id: 'b', status: 'pending'}), makeItem({id: 'c', status: 'pending'})]
		qs.add(normals)
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledTimes(2))

		// Priority items bypass the normal-lane cap; headroom is preserved so
		// "pull now" still spawns while the normal lane is saturated.
		qs.add([makeItem({id: 'p1', status: 'pending', lane: 'priority'}), makeItem({id: 'p2', status: 'pending', lane: 'priority'})])
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledTimes(4))
	})

	it('pushes the matching ceiling down to the download service', () => {
		const {qs, ds} = makeService()
		qs.setConcurrentDownloads(5)
		expect(ds.setMaxConcurrent).toHaveBeenCalledWith(5 + PRIORITY_LANE_HEADROOM)
	})
})

// A slot belongs to a download that runs or starts. A row the user paused, or
// whose start came to nothing, gives it up without waiting for another event.
describe('QueueService — who holds a slot', () => {
	function makeCapped(normalCap: number, ceiling: number) {
		const ds = new FakeDownloadService()
		const qs = new QueueService(fakeStore(), ds as unknown as DownloadService, normalCap, ceiling)
		const status = (id: string) => qs.snapshot().find(item => item.id === id)?.status
		const started = () => ds.start.mock.calls.map(([input]) => new URL((input as {url: string}).url).searchParams.get('v'))
		return {qs, ds, status, started}
	}

	it('starts the fifth download when four are paused, and lets a resume past the limit wait', async () => {
		const {qs, ds, status} = makeCapped(1, 4)
		ds.start.mockImplementation(async () => jobResult('job-fifth'))
		qs.add(Array.from({length: 4}, (_, i) => makeItem({id: `p${i}`, status: 'paused-active', lane: 'priority', lastJobId: `job-${i}`, tempDir: `/tmp/p${i}`})))
		qs.add([makeItem({id: 'fifth', status: 'pending'})])
		await vi.waitFor(() => expect(status('fifth')).toBe('running'))

		ds.resume.mockResolvedValue(ok({resumed: true}))
		for (const id of ['p0', 'p1', 'p2', 'p3']) expect((await qs.resume(id)).ok).toBe(true)

		expect(['p0', 'p1', 'p2'].map(status)).toEqual(['running', 'running', 'running'])
		expect(ds.resume).toHaveBeenCalledTimes(3)
		expect(qs.snapshot().find(item => item.id === 'p3')).toMatchObject({status: 'pending', lastJobId: 'job-3', tempDir: '/tmp/p3'})

		// The place frees up: the waiting row continues its own parked job.
		ds.emit('status', {jobId: 'job-0', stage: 'done', statusKey: 'complete', at: ''})
		await vi.waitFor(() => expect(status('p3')).toBe('running'))
		expect(ds.resume).toHaveBeenLastCalledWith('job-3', {explicit: true})
	})

	it('starts the next row at once when a row is paused while it starts', async () => {
		const {qs, ds, status, started} = makeCapped(1, 4)
		const slow = Promise.withResolvers<unknown>()
		ds.start.mockImplementationOnce(() => slow.promise).mockResolvedValue(jobResult('job-b'))
		ds.pause.mockResolvedValue(ok({paused: true}))
		qs.add([makeItem({id: 'a', status: 'pending'}), makeItem({id: 'b', status: 'pending'}), makeItem({id: 'c', status: 'pending'})])
		expect(started()).toEqual(['a'])

		await qs.pause('a')
		await vi.waitFor(() => expect(status('b')).toBe('running'))

		slow.resolve(jobResult('job-a'))
		await vi.waitFor(() => expect(status('a')).toBe('paused-active'))
		expect(ds.pause).toHaveBeenCalledWith('job-a')
		expect(started()).toEqual(['a', 'b'])
	})

	it.each([
		['fails', async () => undefined, fail({code: 'binary', message: 'no yt-dlp'})],
		['is paused meanwhile', async (qs: QueueService) => void (await qs.pause('a')), jobResult('job-a')],
		['is cancelled meanwhile', async (qs: QueueService) => void (await qs.cancel('a')), jobResult('job-a')],
		['is removed meanwhile', async (qs: QueueService) => void (await qs.remove('a')), jobResult('job-a')]
	])('starts the next row at a limit of one when a start %s, with nothing else happening', async (_outcome, act, answer) => {
		const {qs, ds, status, started} = makeCapped(1, 1)
		const slow = Promise.withResolvers<unknown>()
		ds.start.mockImplementationOnce(() => slow.promise).mockResolvedValue(jobResult('job-b'))
		ds.pause.mockResolvedValue(ok({paused: true}))
		ds.cancel.mockResolvedValue(ok({cancelled: true}))
		qs.add([makeItem({id: 'a', status: 'pending'}), makeItem({id: 'b', status: 'pending'}), makeItem({id: 'c', status: 'pending'})])

		await act(qs)
		slow.resolve(answer)

		await vi.waitFor(() => expect(status('b')).toBe('running'))
		expect(started()).toEqual(['a', 'b'])
	})
})
