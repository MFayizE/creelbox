import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {QueueItem} from '@shared/types.js'
import {flushPersistedQueue, onQueueSaveFailed, readPersistedQueue, savePersistedQueue, schedulePersistedQueue, selectRowsToPersist} from '../src/bridge/queueStorage.js'

const QUEUE_KEY = 'creelbox:android:queue:v1'

const minute = (n: number): string => new Date(Date.UTC(2026, 11, 1) + n * 60_000).toISOString()

function row(id: string, status: QueueItem['status'], finishedAt: string | null = null): QueueItem {
	return {
		id,
		url: `https://site.test/${id}?token=SECRET`,
		title: id,
		thumbnail: '',
		outputDir: 'Downloads/Creelbox',
		formatLabel: 'Full HD',
		status,
		lane: 'normal',
		progressPercent: 0,
		progressDetail: null,
		lastStatus: null,
		error: null,
		addedAt: minute(0),
		finishedAt,
		writeM3u: false,
		retryCount: 0,
		artifacts: [],
		job: {
			kind: 'ranged-format',
			extractor: 'generic',
			extractorKey: 'Generic',
			intent: {kind: 'video-audio', goal: 'best-picture', tier: '1080', fileType: 'auto', audio: {native: {kind: 'default'}}},
			filenameTemplate: '%(title)s [%(id)s].%(ext)s',
			sponsorBlock: {mode: 'off'},
			embed: {chapters: false, metadata: false, thumbnail: false, description: false, thumbnailSidecar: false}
		}
	}
}

/** `count` rows that finished one minute after another. */
const finishedRows = (count: number): QueueItem[] => Array.from({length: count}, (_, n) => row(`done-${n}`, 'done', minute(n)))

function reloaded(rows: QueueItem[]): string[] {
	savePersistedQueue(rows)
	return (readPersistedQueue() ?? []).map(item => item.id)
}

beforeEach(() => localStorage.clear())
afterEach(() => {
	vi.restoreAllMocks()
	vi.useRealTimers()
})

describe('the rows that outlive the app', () => {
	it('are all 60 waiting ones behind 150 finished ones, and the newest finished ones up to 150 rows', () => {
		const waiting = Array.from({length: 60}, (_, n) => row(`waiting-${n}`, 'pending'))
		const kept = reloaded([...finishedRows(150), ...waiting])

		expect(kept.slice(-60)).toEqual(waiting.map(item => item.id))
		expect(kept).toHaveLength(150)
		expect(kept[0]).toBe('done-60')
		expect(kept[89]).toBe('done-149')
	})

	it('are the newest 150 of 200 finished ones, in their order', () => {
		expect(reloaded(finishedRows(200))).toEqual(
			finishedRows(200)
				.slice(50)
				.map(item => item.id)
		)
	})

	it('include an old row that finished only now', () => {
		const kept = reloaded([row('resumed-late', 'done', minute(999)), ...finishedRows(150)])
		expect(kept).toHaveLength(150)
		expect(kept.slice(0, 2)).toEqual(['resumed-late', 'done-1'])
	})

	it.each(['pending', 'probing', 'needs-choice', 'running', 'paused-active', 'paused-held', 'error'] as const)('include every row that is %s, before and behind finished ones', status => {
		const kept = reloaded([row('first', status, status === 'error' ? minute(0) : null), ...finishedRows(160), row('last', status)])
		expect(kept).toHaveLength(150)
		expect([kept[0], kept.at(-1)]).toEqual(['first', 'last'])
	})

	it('are all unfinished ones, even when there are more than 150', () => {
		const waiting = Array.from({length: 200}, (_, n) => row(`waiting-${n}`, 'pending'))
		expect(reloaded([...finishedRows(5), ...waiting])).toEqual(waiting.map(item => item.id))
	})

	it('are chosen without touching the queue itself, equal end times included', () => {
		const rows = [row('a', 'done', minute(1)), row('b', 'done', minute(1)), row('c', 'pending'), row('d', 'cancelled', minute(0))]
		expect(selectRowsToPersist(rows, 2).map(item => item.id)).toEqual(['b', 'c'])
		expect(rows).toHaveLength(4)
	})

	it('are all of a short queue, cancelled ones included', () => {
		expect(reloaded([row('a', 'cancelled', minute(1)), row('b', 'done', minute(2)), row('c', 'pending')])).toEqual(['a', 'b', 'c'])
	})
})

describe('a write that fails', () => {
	// Later than any warning of the test before: one page keeps quiet for a while.
	let clock = Date.UTC(2027, 0, 1)

	function storageIsFull(): void {
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new DOMException(`Setting the value of '${QUEUE_KEY}' exceeded the quota.`, 'QuotaExceededError')
		})
	}
	const stored = (): string[] => (readPersistedQueue() ?? []).map(item => item.id)

	beforeEach(() => {
		clock += 60 * 60_000
		vi.useFakeTimers({now: clock})
		vi.spyOn(console, 'error').mockImplementation(() => undefined)
	})

	afterEach(() => {
		// Leaves nothing unsaved behind for the next test.
		vi.restoreAllMocks()
		savePersistedQueue([])
	})

	it('is reported to the caller, and the stored queue stays as it was', () => {
		expect(savePersistedQueue([row('kept', 'pending')])).toBe(true)
		storageIsFull()
		expect(savePersistedQueue([row('kept', 'pending'), row('new', 'pending')])).toBe(false)
		expect(stored()).toEqual(['kept'])
	})

	it('warns once, however often it repeats, and says nothing about the rows', () => {
		const warned = vi.fn()
		const stop = onQueueSaveFailed(warned)
		storageIsFull()
		for (let n = 0; n < 5; n++) savePersistedQueue([row(`row-${n}`, 'pending')])

		expect(warned.mock.calls).toEqual([[]])
		expect(vi.mocked(console.error).mock.calls).toEqual([['[queue] could not be saved', 'QuotaExceededError']])
		stop()
	})

	it('warns again when it still fails five minutes later', () => {
		const warned = vi.fn()
		const stop = onQueueSaveFailed(warned)
		storageIsFull()
		savePersistedQueue([row('a', 'pending')])
		vi.setSystemTime(clock + 5 * 60_000 - 1)
		savePersistedQueue([row('a', 'pending')])
		expect(warned).toHaveBeenCalledTimes(1)
		vi.setSystemTime(clock + 5 * 60_000)
		savePersistedQueue([row('a', 'pending')])
		expect(warned).toHaveBeenCalledTimes(2)
		stop()
	})

	it('is told to a screen that opens only afterwards, unless it was made up for', () => {
		storageIsFull()
		savePersistedQueue([row('a', 'pending')])
		const late = vi.fn()
		onQueueSaveFailed(late)()
		expect(late).toHaveBeenCalledOnce()

		vi.setSystemTime(clock + 10 * 60_000)
		savePersistedQueue([row('a', 'pending')])
		vi.restoreAllMocks()
		savePersistedQueue([row('a', 'pending')])
		const later = vi.fn()
		onQueueSaveFailed(later)()
		expect(later).not.toHaveBeenCalled()
	})

	it('also warns when the write was put off', () => {
		const warned = vi.fn()
		const stop = onQueueSaveFailed(warned)
		storageIsFull()
		schedulePersistedQueue([row('a', 'running')])
		expect(warned).not.toHaveBeenCalled()
		vi.advanceTimersByTime(5000)
		expect(warned).toHaveBeenCalledOnce()
		stop()
	})

	it('is tried again when the app goes to the background', () => {
		storageIsFull()
		savePersistedQueue([row('a', 'pending')])
		expect(flushPersistedQueue()).toBe(false)
		vi.restoreAllMocks()
		window.dispatchEvent(new Event('pagehide'))
		expect(stored()).toEqual(['a'])
		expect(flushPersistedQueue()).toBe(true)
	})
})

describe('a stored queue that cannot be read', () => {
	it.each(['{not json', '{"rows": []}'])('is not taken for an empty one: %s', raw => {
		localStorage.setItem(QUEUE_KEY, raw)
		expect(readPersistedQueue()).toBeNull()
	})

	it('is told apart from none', () => {
		expect(readPersistedQueue()).toEqual([])
	})
})
