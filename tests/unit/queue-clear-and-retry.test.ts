import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import {DeferredCleanup, findDuplicateLiveRowForRetry, isClearableForScope} from '@main/services/download/queueClearAndRetry.js'
import {QueueUndoStore, restoreUndoEntries} from '@main/services/download/QueueUndoStore.js'
import {makeItem} from '../shared/fixtures.js'

afterEach(() => {
	vi.useRealTimers()
})

describe('queueClearAndRetry', () => {
	it('splits clearable statuses cleanly between done and failed-and-cancelled', () => {
		expect(isClearableForScope(makeItem({id: 'd', status: 'done'}), 'done')).toBe(true)
		expect(isClearableForScope(makeItem({id: 'e', status: 'error'}), 'done')).toBe(false)
		expect(isClearableForScope(makeItem({id: 'c', status: 'cancelled'}), 'done')).toBe(false)

		expect(isClearableForScope(makeItem({id: 'd2', status: 'done'}), 'failed-and-cancelled')).toBe(false)
		expect(isClearableForScope(makeItem({id: 'e2', status: 'error'}), 'failed-and-cancelled')).toBe(true)
		expect(isClearableForScope(makeItem({id: 'c2', status: 'cancelled'}), 'failed-and-cancelled')).toBe(true)
		expect(isClearableForScope(makeItem({id: 'p2', status: 'paused-held'}), 'failed-and-cancelled')).toBe(false)
	})

	it('detects another live row with the same URL on retry', () => {
		const url = 'https://youtube.com/watch?v=same'
		const failed = makeItem({id: 'f1', url, status: 'error'})
		const live = makeItem({id: 'l1', url, status: 'paused-held'})
		const done = makeItem({id: 'd1', url, status: 'done'})
		expect(findDuplicateLiveRowForRetry(failed, [failed, done])).toBeUndefined()
		expect(findDuplicateLiveRowForRetry(failed, [failed, live])?.id).toBe('l1')
	})

	it('DeferredCleanup runs on expiry, cancels on undo, and flushes on quit', async () => {
		vi.useFakeTimers()
		const cleanup = new DeferredCleanup(5000)
		const run = vi.fn().mockResolvedValue(undefined)
		const a = makeItem({id: 'a', status: 'done'})
		const b = makeItem({id: 'b', status: 'done'})
		const c = makeItem({id: 'c', status: 'done'})

		cleanup.schedule(a, run)
		cleanup.schedule(b, run)
		expect(cleanup.cancel('a')).toBe(true)
		expect(cleanup.size).toBe(1)

		await vi.advanceTimersByTimeAsync(5000)
		expect(run).toHaveBeenCalledTimes(1)
		expect(run).toHaveBeenCalledWith(b)

		cleanup.schedule(c, run)
		await cleanup.flushAll()
		expect(run).toHaveBeenCalledTimes(2)
		expect(run).toHaveBeenCalledWith(c)
		expect(cleanup.size).toBe(0)
	})

	it('QueueUndoStore records, restores at original index skipping duplicates, expires, and flushes', async () => {
		vi.useFakeTimers()
		const store = new QueueUndoStore(8000)
		const cleanup = vi.fn().mockResolvedValue(undefined)
		const first = makeItem({id: 'u1', url: 'https://youtube.com/watch?v=u1', status: 'done'})
		const second = makeItem({id: 'u2', url: 'https://youtube.com/watch?v=u2', status: 'paused-held'})
		const third = makeItem({id: 'u3', url: 'https://youtube.com/watch?v=u3', status: 'done'})

		const undoId = store.record(
			[
				{item: first, index: 0},
				{item: second, index: 1}
			],
			cleanup
		)
		expect(undoId).toBeTruthy()
		const taken = store.take(undoId!)
		expect(taken).toHaveLength(2)
		const restored = restoreUndoEntries([third], taken!)
		expect(restored.restored).toBe(2)
		expect(restored.items.map(i => i.id)).toEqual(['u1', 'u2', 'u3'])

		// Duplicate live URL is skipped on restore
		const liveDup = makeItem({id: 'u2-new', url: second.url, status: 'pending'})
		expect(restoreUndoEntries([liveDup], [{item: second, index: 0}]).restored).toBe(0)

		// Expiry triggers cleanup
		store.record([{item: third, index: 0}], cleanup)
		await vi.advanceTimersByTimeAsync(8000)
		expect(cleanup).toHaveBeenCalledWith(third)
		expect(store.size).toBe(0)
	})
})
