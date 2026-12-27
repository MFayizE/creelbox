// @vitest-environment node

import {describe, expect, it, vi, beforeEach, afterEach} from 'vite-plus/test'
import {EventEmitter} from 'node:events'
import {QueueService} from '@main/services/QueueService.js'
import type {DownloadService} from '@main/services/DownloadService.js'
import {createFakeQueueStore} from '../helpers/fakeQueueStore.js'
import {ok} from '@shared/result.js'
import {AUTO_RETRY_BACKOFF_MS} from '@shared/autoRetry.js'
import type {QueueItem, YtDlpErrorKind} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'

class FakeDownloadService extends EventEmitter {
	start = vi.fn()
	cancel = vi.fn()
	pause = vi.fn()
	resume = vi.fn()
	setMaxConcurrent = vi.fn()
}

function fakeStore(items: QueueItem[] = []) {
	return createFakeQueueStore({initialItems: items})
}

function jobResult(jobId = 'job-1') {
	return ok({job: {id: jobId, url: '', outputDir: '/tmp', status: 'running', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()}})
}

function failEvent(jobId: string, kind: YtDlpErrorKind) {
	return {jobId, stage: 'error' as const, statusKey: 'failed' as const, at: new Date().toISOString(), error: {kind, raw: 'boom'}}
}

async function flush() {
	await Promise.resolve()
	await Promise.resolve()
	await Promise.resolve()
}

describe('QueueService — automatic retry', () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	async function startFailingItem(attempts: number) {
		const ds = new FakeDownloadService()
		const qs = new QueueService(fakeStore(), ds as unknown as DownloadService)
		qs.setAutoRetryAttempts(attempts)
		ds.start.mockResolvedValue(jobResult())
		qs.add([makeItem({id: 'a', status: 'pending'})])
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledOnce())
		return {qs, ds}
	}

	it('keeps the planned retry of a failed row that was removed and brought back', async () => {
		const {qs, ds} = await startFailingItem(3)
		ds.emit('status', failEvent('job-1', 'network'))
		await flush()
		const removed = await qs.remove('a')
		await vi.advanceTimersByTimeAsync(1_000)
		expect(qs.undoRemove(removed.ok ? (removed.data.undoId ?? '') : '')).toEqual({ok: true, data: {restored: 1}})

		await vi.advanceTimersByTimeAsync(AUTO_RETRY_BACKOFF_MS[0])
		expect(ds.start).toHaveBeenCalledTimes(2)
	})

	it('leaves a failure alone when auto-retry is off', async () => {
		const {qs, ds} = await startFailingItem(0)
		ds.emit('status', failEvent('job-1', 'network'))
		await flush()

		const item = qs.snapshot()[0]
		expect(item.status).toBe('error')
		expect(item.retryAt).toBeUndefined()
		expect(item.retryCount).toBe(0)
	})

	it('schedules a retry for a transient failure and respawns after the backoff', async () => {
		const {qs, ds} = await startFailingItem(3)
		ds.emit('status', failEvent('job-1', 'network'))
		await flush()

		const scheduled = qs.snapshot()[0]
		expect(scheduled.status).toBe('error')
		expect(scheduled.retryCount).toBe(1)
		expect(scheduled.retryAt).toBeTruthy()

		await vi.advanceTimersByTimeAsync(AUTO_RETRY_BACKOFF_MS[0])
		await flush()

		expect(qs.snapshot()[0].retryAt).toBeUndefined()
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledTimes(2))
	})

	it('does not schedule a retry for a bot wall', async () => {
		const {qs, ds} = await startFailingItem(3)
		ds.emit('status', failEvent('job-1', 'botBlock'))
		await flush()

		expect(qs.snapshot()[0].retryAt).toBeUndefined()
		expect(qs.snapshot()[0].retryCount).toBe(0)
	})

	it('gives up once the configured attempts are exhausted', async () => {
		const {qs, ds} = await startFailingItem(1)
		ds.emit('status', failEvent('job-1', 'network'))
		await flush()
		expect(qs.snapshot()[0].retryCount).toBe(1)

		await vi.advanceTimersByTimeAsync(AUTO_RETRY_BACKOFF_MS[0])
		await flush()
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledTimes(2))

		ds.emit('status', failEvent('job-1', 'network'))
		await flush()

		const item = qs.snapshot()[0]
		expect(item.status).toBe('error')
		expect(item.retryAt).toBeUndefined()
		expect(item.retryCount).toBe(1)
	})

	it('cancelling a waiting item stops its pending retry', async () => {
		const {qs, ds} = await startFailingItem(3)
		ds.emit('status', failEvent('job-1', 'network'))
		await flush()
		expect(qs.snapshot()[0].retryAt).toBeTruthy()

		await qs.cancel('a')
		await vi.advanceTimersByTimeAsync(AUTO_RETRY_BACKOFF_MS[0] * 2)
		await flush()

		expect(qs.snapshot()[0].status).toBe('cancelled')
		expect(ds.start).toHaveBeenCalledOnce()
	})

	it('cancel all drops the planned retry of a failed row, for this session and the next', async () => {
		const saved: {items: QueueItem[]; schedulerPaused: boolean} = {items: [], schedulerPaused: false}
		const store = createFakeQueueStore()
		vi.spyOn(store, 'load').mockImplementation(async () => ok(structuredClone(saved)))
		vi.spyOn(store, 'save').mockImplementation(async (items: QueueItem[], schedulerPaused = false) => {
			Object.assign(saved, structuredClone({items, schedulerPaused}))
			return ok(undefined)
		})
		const ds = new FakeDownloadService()
		ds.start.mockResolvedValue(jobResult())
		const qs = new QueueService(store, ds as unknown as DownloadService)
		qs.setAutoRetryAttempts(3)
		qs.add([makeItem({id: 'a', status: 'pending'})])
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledOnce())
		ds.emit('status', failEvent('job-1', 'network'))
		await flush()
		// The plan is on disk, so clearing only the timer would leave it there.
		expect(saved.items[0].retryAt).toBeTruthy()

		await qs.cancel(null)

		expect(qs.snapshot()[0].status).toBe('error')
		expect(qs.snapshot()[0].retryAt).toBeUndefined()
		expect(saved.items[0].retryAt).toBeUndefined()

		await vi.advanceTimersByTimeAsync(AUTO_RETRY_BACKOFF_MS[0] * 2)
		const nextDs = new FakeDownloadService()
		nextDs.start.mockResolvedValue(jobResult())
		const nextLaunch = new QueueService(store, nextDs as unknown as DownloadService)
		nextLaunch.setAutoRetryAttempts(3)
		await nextLaunch.init()
		await vi.advanceTimersByTimeAsync(AUTO_RETRY_BACKOFF_MS[0] * 2)

		expect(ds.start).toHaveBeenCalledOnce()
		expect(nextDs.start).not.toHaveBeenCalled()
	})

	it('a manual retry clears the schedule and restores the full budget', async () => {
		const {qs, ds} = await startFailingItem(3)
		ds.emit('status', failEvent('job-1', 'network'))
		await flush()
		expect(qs.snapshot()[0].retryCount).toBe(1)

		await qs.retry('a')
		await flush()

		const item = qs.snapshot()[0]
		expect(item.retryCount).toBe(0)
		expect(item.retryAt).toBeUndefined()
	})

	it('re-arms a retry that was pending when the app quit', async () => {
		const ds = new FakeDownloadService()
		const persisted = makeItem({id: 'a', status: 'error'})
		persisted.retryCount = 1
		persisted.retryAt = new Date(Date.now() - 1_000).toISOString()
		const qs = new QueueService(fakeStore([persisted]), ds as unknown as DownloadService)
		qs.setAutoRetryAttempts(3)
		ds.start.mockResolvedValue(jobResult())

		await qs.init()
		await vi.advanceTimersByTimeAsync(0)
		await flush()

		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledOnce())
	})
})

describe('QueueService — auto-retry budget changes', () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	async function scheduledRetry() {
		const ds = new FakeDownloadService()
		const qs = new QueueService(fakeStore(), ds as unknown as DownloadService)
		qs.setAutoRetryAttempts(3)
		ds.start.mockResolvedValue(jobResult())
		qs.add([makeItem({id: 'a', status: 'pending'})])
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledOnce())
		ds.emit('status', failEvent('job-1', 'network'))
		await flush()
		expect(qs.snapshot()[0].retryAt).toBeTruthy()
		return {qs, ds}
	}

	it('turning auto-retry off cancels a scheduled retry', async () => {
		const {qs, ds} = await scheduledRetry()

		qs.setAutoRetryAttempts(0)
		await flush()
		expect(qs.snapshot()[0].retryAt).toBeUndefined()

		await vi.advanceTimersByTimeAsync(AUTO_RETRY_BACKOFF_MS[0] * 2)
		await flush()

		// Still the single original spawn — the disabled retry never fired.
		expect(ds.start).toHaveBeenCalledOnce()
		expect(qs.snapshot()[0].status).toBe('error')
	})

	it('lowering the budget to exactly the consumed count keeps the schedule', async () => {
		const {qs, ds} = await scheduledRetry()
		expect(qs.snapshot()[0].retryCount).toBe(1)

		// Budget of 1 still covers a first retry, so this one survives.
		qs.setAutoRetryAttempts(1)
		await flush()
		expect(qs.snapshot()[0].retryAt).toBeTruthy()

		await vi.advanceTimersByTimeAsync(AUTO_RETRY_BACKOFF_MS[0])
		await flush()
		await vi.waitFor(() => expect(ds.start).toHaveBeenCalledTimes(2))
	})
})
