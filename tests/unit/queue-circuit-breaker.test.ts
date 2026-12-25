// @vitest-environment node

import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {EventEmitter} from 'node:events'
import log from 'electron-log/main.js'
import {QueueService} from '@main/services/QueueService.js'
import type {DownloadService} from '@main/services/DownloadService.js'
import {createFakeQueueStore} from '../helpers/fakeQueueStore.js'
import {fail, ok} from '@shared/result.js'
import type {LocalizedError} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'

// Without a connection, or with a broken tool, every start fails. The queue must
// stop spending rows on it, ask again now and then, and go on by itself.

class FakeDownloadService extends EventEmitter {
	start = vi.fn()
	cancel = vi.fn()
	pause = vi.fn()
	resume = vi.fn()
	setMaxConcurrent = vi.fn()
}

const NETWORK: LocalizedError = {kind: 'network', raw: 'Failed to resolve host'}
const SETTLE_MS = 2_000

function setup({cap = 1, online = () => true}: {cap?: number; online?: () => boolean} = {}) {
	const ds = new FakeDownloadService()
	let jobs = 0
	ds.start.mockImplementation(async () => {
		jobs += 1
		return ok({job: {id: `job-${jobs}`, url: '', outputDir: '/tmp', status: 'running', createdAt: '', updatedAt: ''}})
	})
	const qs = new QueueService(createFakeQueueStore(), ds as unknown as DownloadService, cap, cap + 3)
	qs.setOnlineCheck(online)
	const notices: string[] = []
	qs.on('starts-held', (event: {reason: string}) => notices.push(event.reason))
	const count = (status: string) => qs.snapshot().filter(item => item.status === status).length
	const running = () => qs.snapshot().filter(item => item.status === 'running')
	const failRunning = (error: LocalizedError = NETWORK) => {
		for (const item of running()) ds.emit('status', {jobId: item.lastJobId, stage: 'error', statusKey: 'ytdlpExitCode', error, at: ''})
	}
	// Every download fails a moment after it starts, as with a dead connection.
	const failEverythingFor = async (ms: number, error: LocalizedError = NETWORK) => {
		for (let passed = 0; passed < ms; passed += 250) {
			failRunning(error)
			await vi.advanceTimersByTimeAsync(250)
		}
		failRunning(error)
	}
	const receiveBytes = (jobId: string | null | undefined) => ds.emit('progress', {jobId, line: '', percent: 1.5, speedBps: 1000, at: ''})
	return {ds, qs, notices, count, running, failRunning, failEverythingFor, receiveBytes}
}

function rows(count: number, prefix = 'r', url = (id: string) => `https://youtube.com/watch?v=${id}`) {
	return Array.from({length: count}, (_, i) => makeItem({id: `${prefix}${i}`, status: 'pending', url: url(`${prefix}${i}`)}))
}

function logLines(): string[] {
	// The log mock answers every level with one function.
	return vi.mocked(log.info).mock.calls.flatMap(([message]) => (typeof message === 'string' && message.startsWith('Queue starts') ? [message] : []))
}

beforeEach(() => {
	vi.useFakeTimers()
	vi.mocked(log.info).mockClear()
})
afterEach(() => vi.useRealTimers())

describe('a queue whose downloads all fail to connect', () => {
	it('stops after three failures and leaves the other 497 waiting, with one notice and one log line', async () => {
		const {qs, count, failEverythingFor, notices} = setup()
		qs.add(rows(500))
		await failEverythingFor(10_000)

		expect(count('error')).toBe(3)
		expect(count('pending')).toBe(497)
		expect(notices).toEqual(['connection'])
		expect(logLines()).toEqual(['Queue starts held'])
	})

	it('tries one row after 15 s, waits longer after each failure up to 60 s, and goes on once one works', async () => {
		const {qs, ds, count, failRunning, failEverythingFor, receiveBytes, running} = setup({cap: 3})
		qs.add(rows(500))
		await vi.advanceTimersByTimeAsync(0)
		failRunning()
		expect(count('error')).toBe(3)

		let starts = 3
		for (const waitMs of [15_000, 30_000, 60_000, 60_000]) {
			await vi.advanceTimersByTimeAsync(waitMs - 1)
			expect(ds.start).toHaveBeenCalledTimes(starts)
			await vi.advanceTimersByTimeAsync(1)
			starts += 1
			expect(ds.start).toHaveBeenCalledTimes(starts)
			// Nothing joins the trial while it is open.
			await qs.setLane(qs.snapshot().findLast(item => item.status === 'pending')?.id ?? '', 'priority')
			expect(ds.start).toHaveBeenCalledTimes(starts)
			failRunning()
		}
		expect(count('error')).toBe(7)

		await vi.advanceTimersByTimeAsync(60_000)
		expect(running()).toHaveLength(1)
		receiveBytes(running()[0]?.lastJobId)
		await vi.advanceTimersByTimeAsync(SETTLE_MS)
		expect(running().filter(item => item.lane === 'normal').length).toBe(3)
		expect(logLines().at(-1)).toBe('Queue starts resumed')

		// Closed means closed: it takes three new failures, and the first wait is short again.
		const failedBefore = count('error')
		await failEverythingFor(5_000)
		expect(count('error')).toBeGreaterThanOrEqual(failedBefore + 3)
		const held = ds.start.mock.calls.length
		await vi.advanceTimersByTimeAsync(15_000)
		expect(ds.start).toHaveBeenCalledTimes(held + 1)
	})

	it('a zero-percent line is no sign of life, and a site that answers is', async () => {
		const {qs, ds, count, failRunning, running} = setup()
		qs.add(rows(20))
		for (let i = 0; i < 2; i++) {
			await vi.advanceTimersByTimeAsync(SETTLE_MS)
			ds.emit('progress', {jobId: running()[0]?.lastJobId, line: '[info] x', at: ''})
			failRunning()
		}
		await vi.advanceTimersByTimeAsync(SETTLE_MS)
		failRunning({kind: 'unavailable', raw: 'Video unavailable'})
		for (let i = 0; i < 2; i++) {
			await vi.advanceTimersByTimeAsync(SETTLE_MS)
			failRunning()
		}
		await vi.advanceTimersByTimeAsync(SETTLE_MS)
		expect(count('error')).toBe(5)
		expect(running()).toHaveLength(1)

		failRunning()
		await vi.advanceTimersByTimeAsync(SETTLE_MS)
		expect(running()).toHaveLength(0)
	})

	it.each([
		['Retry', async (qs: QueueService) => qs.retry('r0')],
		['Resume', async (qs: QueueService) => qs.resume('held')],
		['Resume All', async (qs: QueueService) => qs.resumeAll()]
	])('%s starts downloads again at once', async (_name, act) => {
		const {qs, failEverythingFor, running} = setup()
		qs.add([makeItem({id: 'held', status: 'paused-held'}), ...rows(10)])
		await failEverythingFor(3_000)
		expect(running()).toHaveLength(0)

		await act(qs)
		await vi.advanceTimersByTimeAsync(0)
		expect(running()).toHaveLength(1)
	})

	it('lets another row try when the user cancels the trial', async () => {
		const {qs, ds, failEverythingFor, running} = setup()
		ds.cancel.mockResolvedValue(ok({cancelled: true}))
		qs.add(rows(10))
		await failEverythingFor(3_000)
		await vi.advanceTimersByTimeAsync(15_000)
		const trial = running()[0]
		await qs.cancel(trial?.id ?? '')
		await vi.advanceTimersByTimeAsync(SETTLE_MS)
		expect(running()).toHaveLength(1)
		expect(running()[0]?.id).not.toBe(trial?.id)
	})

	it('one dead site holds only its own rows; a second one holds them all', async () => {
		const {qs, count, failRunning, running} = setup()
		qs.add([...rows(10, 'dead'), ...rows(2, 'live', id => `https://vimeo.com/${id}`)])
		for (let i = 0; i < 3; i++) {
			await vi.advanceTimersByTimeAsync(SETTLE_MS)
			failRunning()
		}
		await vi.advanceTimersByTimeAsync(SETTLE_MS)
		expect(count('error')).toBe(3)
		expect(running().map(item => item.id)).toEqual(['live0'])

		failRunning()
		await vi.advanceTimersByTimeAsync(SETTLE_MS)
		expect(count('error')).toBe(4)
		expect(running()).toHaveLength(0)
	})
})

describe('a queue whose tool does not start', () => {
	it('stops after three failed starts, without waiting for another event between them', async () => {
		const {qs, ds, count, notices} = setup()
		ds.start.mockResolvedValue(fail({code: 'download', message: 'yt-dlp could not be prepared'}))
		qs.add(rows(500))
		await vi.advanceTimersByTimeAsync(SETTLE_MS)
		expect(count('error')).toBe(3)
		expect(count('pending')).toBe(497)
		expect(notices).toEqual(['tool'])
	})

	it('counts a yt-dlp the system refuses to run', async () => {
		const {qs, count, notices, failEverythingFor} = setup()
		qs.add(rows(50))
		await failEverythingFor(5_000, {kind: 'unknown', raw: 'spawn C:\\Tools\\yt-dlp.exe ENOENT'})
		expect(count('error')).toBe(3)
		expect(notices).toEqual(['tool'])
	})
})

describe('a computer that is offline', () => {
	it('starts nothing, then everything once the connection is back', async () => {
		let online = false
		const {qs, ds, count, running, notices} = setup({cap: 2, online: () => online})
		qs.add(rows(500))
		await vi.advanceTimersByTimeAsync(10 * 60_000)
		expect(ds.start).not.toHaveBeenCalled()
		expect(count('pending')).toBe(500)
		expect(notices).toEqual(['connection'])
		expect(logLines()).toEqual(['Queue starts held'])

		online = true
		await vi.advanceTimersByTimeAsync(5_000)
		expect(running()).toHaveLength(2)
		expect(logLines()).toEqual(['Queue starts held', 'Queue starts resumed'])
	})

	it('tells the user once a window listens, when nothing did at first', async () => {
		const {qs, notices} = setup({online: () => false})
		qs.removeAllListeners('starts-held')
		qs.add(rows(1))
		await vi.advanceTimersByTimeAsync(20_000)
		qs.on('starts-held', (event: {reason: string}) => notices.push(event.reason))
		await vi.advanceTimersByTimeAsync(20_000)
		expect(notices).toEqual(['connection'])
	})

	it('believes the user over the system: Resume All tries anyway, and three failures hold it again', async () => {
		const {qs, count, failEverythingFor, running} = setup({online: () => false})
		qs.add(rows(500))
		await qs.resumeAll()
		await vi.advanceTimersByTimeAsync(0)
		expect(running()).toHaveLength(1)
		await failEverythingFor(5_000)
		expect(count('error')).toBe(3)
	})

	it('writes no link, folder or name to the log', async () => {
		const {qs, failEverythingFor} = setup()
		qs.add(rows(5))
		await failEverythingFor(3_000)
		const calls = vi.mocked(log.info).mock.calls.filter(([message]) => message === 'Queue starts held')
		expect(calls).toEqual([['Queue starts held', {reason: 'connection', failures: 3, everySite: false, retryInMs: 15_000}]])
	})
})
