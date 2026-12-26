import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import {QueuePersistScheduler} from '@main/services/download/QueuePersistScheduler.js'

afterEach(() => {
	vi.useRealTimers()
})

describe('QueuePersistScheduler', () => {
	it('coalesces 100 rapid non-critical updates into far fewer saves (<= 10)', async () => {
		vi.useFakeTimers()
		const save = vi.fn().mockResolvedValue(true)
		const scheduler = new QueuePersistScheduler(save, {debounceMs: 250, maxWaitMs: 1000, lockRetryMs: 1200})

		for (let i = 0; i < 100; i++) {
			scheduler.schedule()
			await vi.advanceTimersByTimeAsync(5)
		}
		await vi.advanceTimersByTimeAsync(300)
		await scheduler.flush()

		expect(save.mock.calls.length).toBeGreaterThanOrEqual(1)
		expect(save.mock.calls.length).toBeLessThanOrEqual(10)
	})

	it('respects maxWait even under continuous updates', async () => {
		vi.useFakeTimers()
		const save = vi.fn().mockResolvedValue(true)
		const scheduler = new QueuePersistScheduler(save, {debounceMs: 250, maxWaitMs: 1000, lockRetryMs: 1200})

		for (let i = 0; i < 12; i++) {
			scheduler.schedule()
			await vi.advanceTimersByTimeAsync(100)
		}
		expect(save).toHaveBeenCalledTimes(1)
	})

	it('flushNow cancels pending debounce and saves immediately', async () => {
		vi.useFakeTimers()
		const save = vi.fn().mockResolvedValue(true)
		const scheduler = new QueuePersistScheduler(save, {debounceMs: 250, maxWaitMs: 1000, lockRetryMs: 1200})

		scheduler.schedule()
		expect(save).not.toHaveBeenCalled()
		scheduler.flushNow()
		await scheduler.flush()
		expect(save).toHaveBeenCalledTimes(1)
		await vi.advanceTimersByTimeAsync(500)
		expect(save).toHaveBeenCalledTimes(1)
	})

	it('runs one trailing save without overtaking when mutations arrive mid-write', async () => {
		let releaseFirst: ((ok: boolean) => void) | undefined
		let calls = 0
		const save = vi.fn(() => {
			calls++
			if (calls === 1) return new Promise<boolean>(resolve => (releaseFirst = resolve))
			return Promise.resolve(true)
		})
		const scheduler = new QueuePersistScheduler(save, {debounceMs: 250, maxWaitMs: 1000, lockRetryMs: 1200})

		scheduler.flushNow()
		scheduler.flushNow()
		scheduler.flushNow()
		expect(save).toHaveBeenCalledTimes(1)

		releaseFirst?.(true)
		await scheduler.flush()
		expect(save).toHaveBeenCalledTimes(2)
	})

	it('schedules a delayed follow-up retry after a failed save', async () => {
		vi.useFakeTimers()
		const save = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true)
		const scheduler = new QueuePersistScheduler(save, {debounceMs: 250, maxWaitMs: 1000, lockRetryMs: 1200})

		scheduler.flushNow()
		await vi.advanceTimersByTimeAsync(0)
		expect(save).toHaveBeenCalledTimes(1)

		await vi.advanceTimersByTimeAsync(1200)
		await scheduler.flush()
		expect(save).toHaveBeenCalledTimes(2)
	})

	it('coalesces 500 rapid title updates well under the 500ms main-thread budget', async () => {
		vi.useFakeTimers()
		const save = vi.fn().mockResolvedValue(true)
		const scheduler = new QueuePersistScheduler(save, {debounceMs: 250, maxWaitMs: 1000, lockRetryMs: 1200})

		const start = performance.now()
		for (let i = 0; i < 500; i++) scheduler.schedule()
		const elapsedMs = performance.now() - start

		await vi.advanceTimersByTimeAsync(300)
		await scheduler.flush()

		expect(elapsedMs).toBeLessThan(500)
		expect(save).toHaveBeenCalledTimes(1)
	})

	it('keeps a full merged-download sequence within <= 5 saves', async () => {
		vi.useFakeTimers()
		const save = vi.fn().mockResolvedValue(true)
		const scheduler = new QueuePersistScheduler(save, {debounceMs: 250, maxWaitMs: 1000, lockRetryMs: 1200})

		scheduler.flushNow() // started
		await vi.advanceTimersByTimeAsync(0)
		for (let i = 0; i < 5; i++) scheduler.schedule() // tempDir / title / artifact metadata
		scheduler.flushNow() // merging / phase transition
		await vi.advanceTimersByTimeAsync(0)
		scheduler.flushNow() // completed
		await scheduler.flush()

		expect(save.mock.calls.length).toBeLessThanOrEqual(5)
	})
})
