// @vitest-environment node

import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {EventEmitter} from 'node:events'
import log from 'electron-log/main.js'
import {QueueService} from '@main/services/QueueService.js'
import {LaunchGate} from '@main/services/LaunchGate.js'
import {RATE_LIMIT_BASE_MS, SiteRequestState} from '@main/services/SiteRequestState.js'
import type {DownloadService} from '@main/services/DownloadService.js'
import {createFakeQueueStore} from '../helpers/fakeQueueStore.js'
import {INTER_JOB_SLEEP_MS} from '@shared/constants.js'
import {fail, ok} from '@shared/result.js'
import {makeItem} from '../shared/fixtures.js'

// yt-dlp reports progress several times a second. A report frees no slot, so it
// must not plan the queue again, and rows that keep waiting for their site must
// not fill the log. They still start on their own when their wait ends.

class FakeDownloadService extends EventEmitter {
	start = vi.fn()
	cancel = vi.fn()
	pause = vi.fn()
	resume = vi.fn()
	setMaxConcurrent = vi.fn()
}

const HELD_ROWS = 500

function setup() {
	const siteRequests = new SiteRequestState({random: () => 1})
	const ds = new FakeDownloadService()
	let jobs = 0
	ds.start.mockImplementation(async () => {
		jobs += 1
		return ok({job: {id: `job-${jobs}`, url: '', outputDir: '/tmp', status: 'running', createdAt: '', updatedAt: ''}})
	})
	const store = createFakeQueueStore()
	const qs = new QueueService(store, ds as unknown as DownloadService, 2, 2, undefined, undefined, new LaunchGate({cooldowns: siteRequests}))
	return {siteRequests, ds, qs}
}

function report(ds: FakeDownloadService, jobId: string, times: number): void {
	for (let i = 0; i < times; i++) ds.emit('progress', {jobId, percent: (i % 100) + 0.5, line: '', at: ''})
}

function scheduleLines(): Record<string, unknown>[] {
	return vi.mocked(log.info).mock.calls.flatMap(([message, detail]) => (message === 'recomputeSchedule' ? [detail as Record<string, unknown>] : []))
}

function startedUrls(ds: FakeDownloadService): string[] {
	return ds.start.mock.calls.map(([input]) => (input as {url: string}).url)
}

describe('QueueService — what a waiting queue writes to the log', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		vi.mocked(log.info).mockClear()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	// One download runs (another site) while every other row waits for its site.
	async function withHeldRows() {
		const made = setup()
		made.siteRequests.recordRateLimit('youtube', 'rateLimited')
		made.qs.add([makeItem({id: 'going', status: 'pending', url: 'https://vimeo.com/1'})])
		await vi.advanceTimersByTimeAsync(0)
		expect(startedUrls(made.ds)).toEqual(['https://vimeo.com/1'])
		vi.mocked(log.info).mockClear()
		made.qs.add(Array.from({length: HELD_ROWS}, (_, i) => makeItem({id: `held-${i}`, status: 'pending'})))
		return made
	}

	it('writes one short line for 500 waiting rows over 1,000 progress reports', async () => {
		const {ds, qs} = await withHeldRows()

		report(ds, 'job-1', 1000)

		expect(qs.snapshot()[0].progressPercent).toBe(99.5)
		const lines = scheduleLines()
		expect(lines).toHaveLength(1)
		expect(lines[0]).toMatchObject({siteHeldCount: HELD_ROWS, siteHeldSample: ['held-0', 'held-1', 'held-2']})
		expect(JSON.stringify(lines[0]).length).toBeLessThan(600)
	})

	it('starts the waiting rows on time while progress keeps coming', async () => {
		const {ds} = await withHeldRows()

		report(ds, 'job-1', 50)
		await vi.advanceTimersByTimeAsync(RATE_LIMIT_BASE_MS - 1)
		report(ds, 'job-1', 50)
		expect(ds.start).toHaveBeenCalledTimes(1)

		await vi.advanceTimersByTimeAsync(1)
		expect(startedUrls(ds)).toEqual(['https://vimeo.com/1', 'https://youtube.com/watch?v=held-0'])
	})

	it('starts the next row on time after the pause between two downloads, while another one reports progress', async () => {
		const {ds, qs} = setup()
		qs.add(['a', 'b', 'c'].map(id => makeItem({id, status: 'pending'})))
		await vi.advanceTimersByTimeAsync(0)
		expect(ds.start).toHaveBeenCalledTimes(2)

		ds.emit('status', {jobId: 'job-1', stage: 'done', statusKey: 'complete', at: ''})
		report(ds, 'job-2', 50)
		await vi.advanceTimersByTimeAsync(INTER_JOB_SLEEP_MS - 1)
		report(ds, 'job-2', 50)
		expect(ds.start).toHaveBeenCalledTimes(2)

		await vi.advanceTimersByTimeAsync(1)
		expect(ds.start).toHaveBeenCalledTimes(3)
	})

	// A start gives its slot back only after the row is settled, so that change
	// alone plans the queue too early: the next row must not wait for another one.
	it.each([
		['fails', async () => undefined],
		['is cancelled', async (qs: QueueService) => void (await qs.cancel('b'))]
	])('gives a slot to the next row when a start %s while another download reports progress', async (outcome, act) => {
		const {ds, qs} = setup()
		ds.cancel.mockResolvedValue(ok(undefined))
		qs.add([makeItem({id: 'a', status: 'pending'})])
		await vi.advanceTimersByTimeAsync(0)
		const start = Promise.withResolvers<unknown>()
		ds.start.mockImplementationOnce(() => start.promise)
		qs.add([makeItem({id: 'b', status: 'pending'}), makeItem({id: 'c', status: 'pending'})])
		await vi.advanceTimersByTimeAsync(0)
		expect(startedUrls(ds)).toHaveLength(2)

		await act(qs)
		start.resolve(outcome === 'fails' ? fail({code: 'binary', message: 'no yt-dlp'}) : ok({job: {id: 'job-b', url: '', outputDir: '/tmp', status: 'running', createdAt: '', updatedAt: ''}}))
		await vi.advanceTimersByTimeAsync(0)
		report(ds, 'job-1', 1)
		await vi.advanceTimersByTimeAsync(0)

		expect(startedUrls(ds)).toEqual(['a', 'b', 'c'].map(id => `https://youtube.com/watch?v=${id}`))
	})

	it('writes again only when other rows wait, or they wait for another time', async () => {
		const {siteRequests, qs} = await withHeldRows()
		expect(scheduleLines()).toHaveLength(1)

		// Plans the queue again each time, with the same rows waiting as before.
		for (let i = 0; i < 100; i++) await qs.setLane('going', i % 2 === 0 ? 'priority' : 'normal')
		expect(scheduleLines()).toHaveLength(1)

		await qs.remove('held-0')
		expect(scheduleLines()).toHaveLength(2)
		expect(scheduleLines()[1]).toMatchObject({siteHeldCount: HELD_ROWS - 1, siteHeldSample: ['held-1', 'held-2', 'held-3']})

		await vi.advanceTimersByTimeAsync(1000)
		siteRequests.recordRateLimit('youtube', 'rateLimited')
		await qs.setLane('going', 'priority')
		const untils = scheduleLines().map(line => line.siteHoldUntil)
		expect(new Set(untils).size).toBe(2)
		expect(untils).toHaveLength(3)
	})
})
