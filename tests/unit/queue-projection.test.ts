import {describe, expect, it, vi} from 'vite-plus/test'
import {applyQueueProjectionBatch, bindQueueProjection, projectQueueSnapshot, type QueueProjectionBindings} from '@renderer/store/queueProjection.js'
import type {QueueItem, QueueSchedulerEventPayload, QueueSnapshotPayload, QueueTransferEventPayload, QueueTransferSample} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'

function state(queue: QueueItem[] = [], queueTransfers: Record<string, QueueTransferSample> = {}): {queue: QueueItem[]; schedulerPaused: boolean; queueTransfers: Record<string, QueueTransferSample>} {
	return {queue, schedulerPaused: false, queueTransfers}
}

describe('QueueProjection', () => {
	it('passes on that the queue was not saved, until it is unbound', () => {
		const heard = new Set<() => void>()
		const events: QueueProjectionBindings = {
			onSnapshot: () => vi.fn(),
			onAdded: () => vi.fn(),
			onUpdated: () => vi.fn(),
			onRemoved: () => vi.fn(),
			onScheduler: () => vi.fn(),
			onTransfer: () => vi.fn(),
			onSaveFailed: listener => {
				heard.add(listener)
				return () => heard.delete(listener)
			}
		}
		const onSaveFailed = vi.fn()
		const unbind = bindQueueProjection({events, get: () => state(), set: vi.fn(), schedule: vi.fn(), readSuccessfulDownloadCount: () => 0, onDoneIncrements: vi.fn(), onSaveFailed})

		for (const listener of heard) listener()
		expect(onSaveFailed).toHaveBeenCalledOnce()
		unbind()
		expect(heard.size).toBe(0)
	})

	it('passes on why waiting rows are held, until it is unbound', () => {
		const heard = new Set<(event: {reason: 'connection' | 'tool'}) => void>()
		const none = () => vi.fn()
		const events: QueueProjectionBindings = {
			onSnapshot: none,
			onAdded: none,
			onUpdated: none,
			onRemoved: none,
			onScheduler: none,
			onTransfer: none,
			onStartsHeld: listener => {
				heard.add(listener)
				return () => heard.delete(listener)
			}
		}
		const onStartsHeld = vi.fn()
		const unbind = bindQueueProjection({events, get: () => state(), set: vi.fn(), schedule: vi.fn(), readSuccessfulDownloadCount: () => 0, onDoneIncrements: vi.fn(), onStartsHeld})

		for (const listener of heard) listener({reason: 'connection'})
		expect(onStartsHeld.mock.calls).toEqual([[{reason: 'connection'}]])
		unbind()
		expect(heard.size).toBe(0)
	})

	it('projects snapshots', () => {
		const patch = projectQueueSnapshot({items: [makeItem({id: 'q1', status: 'done'})], schedulerPaused: false})

		expect(patch).toEqual({queue: [expect.objectContaining({id: 'q1', status: 'done'})], schedulerPaused: false, queueTransfers: {}})
	})

	it('projects the scheduler-paused flag into state', () => {
		const patch = projectQueueSnapshot({items: [makeItem({id: 'q1', status: 'pending'})], schedulerPaused: true})

		expect(patch.schedulerPaused).toBe(true)
		expect(patch.queue).toHaveLength(1)
	})

	it('deduplicates snapshot items by id and avoids duplicate rows on add', () => {
		const first = makeItem({id: 'dup', status: 'pending'})
		const latest = makeItem({id: 'dup', status: 'running'})
		const patch = projectQueueSnapshot({items: [first, latest], schedulerPaused: false})
		expect(patch.queue?.map(item => [item.id, item.status])).toEqual([['dup', 'running']])

		const merged = applyQueueProjectionBatch(state([first]), {removes: new Set(), adds: [{items: [latest], atIdx: 0}], updates: new Map()})
		expect(merged.queue.map(item => [item.id, item.status])).toEqual([['dup', 'running']])
	})

	it('applies remove, add, then update in a single batch and counts completed transitions', () => {
		const q1 = makeItem({id: 'q1', status: 'running'})
		const q2 = makeItem({id: 'q2', status: 'pending'})
		const q3 = makeItem({id: 'q3', status: 'pending'})

		const result = applyQueueProjectionBatch(state([q1, q2]), {removes: new Set(['q2']), adds: [{items: [q3], atIdx: 9}], updates: new Map([['q1', {...q1, status: 'done', progressPercent: 100}]])})

		expect(result.doneIncrements).toBe(1)
		expect(result.queue.map(item => [item.id, item.status])).toEqual([
			['q1', 'done'],
			['q3', 'pending']
		])
		expect(result.patch).toMatchObject({queue: result.queue})
	})

	it('binds queue events through the scheduler and reports done increments with the previous milestone count', () => {
		const listeners: Partial<{snapshot: (event: QueueSnapshotPayload) => void; added: (event: {items: QueueItem[]; atIdx: number}) => void; updated: (event: {item: QueueItem}) => void; removed: (event: {itemId: string}) => void; scheduler: (event: QueueSchedulerEventPayload) => void}> = {}
		const events: QueueProjectionBindings = {
			onSnapshot: listener => {
				listeners.snapshot = listener
				return vi.fn()
			},
			onAdded: listener => {
				listeners.added = listener
				return vi.fn()
			},
			onUpdated: listener => {
				listeners.updated = listener
				return vi.fn()
			},
			onRemoved: listener => {
				listeners.removed = listener
				return vi.fn()
			},
			onScheduler: listener => {
				listeners.scheduler = listener
				return vi.fn()
			},
			onTransfer: () => vi.fn()
		}
		let current = {...state([makeItem({id: 'q1', status: 'running'})]), settings: {common: {successfulDownloadCount: 2}}}
		const scheduled: (() => void)[] = []
		const onDoneIncrements = vi.fn()

		bindQueueProjection({
			events,
			get: () => current,
			set: patcher => {
				current = {...current, ...patcher(current)}
			},
			schedule: callback => scheduled.push(callback),
			readSuccessfulDownloadCount: () => current.settings.common.successfulDownloadCount,
			onDoneIncrements
		})

		listeners.updated?.({item: {...current.queue[0], status: 'done', progressPercent: 100}})
		expect(scheduled).toHaveLength(1)
		scheduled[0]()

		expect(current.queue[0].status).toBe('done')
		expect(onDoneIncrements).toHaveBeenCalledWith(1, 2)
	})

	// Auto-remove takes a finished row out five seconds after it completes; a
	// hidden window holds the flush back longer than that, so the done update and
	// the removal reach one batch and the removal discards the update.
	it('still counts a download that finished and was removed before the batch flushed', () => {
		const listeners: Partial<{updated: (event: {item: QueueItem}) => void; removed: (event: {itemId: string}) => void}> = {}
		const events: QueueProjectionBindings = {
			onSnapshot: () => vi.fn(),
			onAdded: () => vi.fn(),
			onUpdated: listener => {
				listeners.updated = listener
				return vi.fn()
			},
			onRemoved: listener => {
				listeners.removed = listener
				return vi.fn()
			},
			onScheduler: () => vi.fn(),
			onTransfer: () => vi.fn()
		}
		let current = {...state([makeItem({id: 'q1', status: 'running'}), makeItem({id: 'q2', status: 'done'})]), settings: {common: {successfulDownloadCount: 2}}}
		const scheduled: (() => void)[] = []
		const onDoneIncrements = vi.fn()

		bindQueueProjection({events, get: () => current, set: patcher => (current = {...current, ...patcher(current)}), schedule: callback => scheduled.push(callback), readSuccessfulDownloadCount: () => current.settings.common.successfulDownloadCount, onDoneIncrements})

		listeners.updated?.({item: {...current.queue[0], status: 'done', progressPercent: 100}})
		listeners.removed?.({itemId: 'q1'})
		// A row that was already done when it left is not a new success.
		listeners.removed?.({itemId: 'q2'})
		scheduled[0]()

		expect(current.queue).toHaveLength(0)
		expect(onDoneIncrements).toHaveBeenCalledOnce()
		expect(onDoneIncrements).toHaveBeenCalledWith(1, 2)
	})

	it('binds scheduler events to the schedulerPaused state field', () => {
		const listeners: Partial<{scheduler: (event: QueueSchedulerEventPayload) => void}> = {}
		const events: QueueProjectionBindings = {
			onSnapshot: () => vi.fn(),
			onAdded: () => vi.fn(),
			onUpdated: () => vi.fn(),
			onRemoved: () => vi.fn(),
			onScheduler: listener => {
				listeners.scheduler = listener
				return vi.fn()
			},
			onTransfer: () => vi.fn()
		}
		let current = {...state([makeItem({id: 'q1', status: 'pending'})]), settings: {common: {successfulDownloadCount: 0}}}

		bindQueueProjection({
			events,
			get: () => current,
			set: patcher => {
				current = {...current, ...patcher(current)}
			},
			schedule: callback => callback(),
			readSuccessfulDownloadCount: () => current.settings.common.successfulDownloadCount,
			onDoneIncrements: vi.fn()
		})

		listeners.scheduler?.({paused: true})
		expect(current.schedulerPaused).toBe(true)

		listeners.scheduler?.({paused: false})
		expect(current.schedulerPaused).toBe(false)
	})

	// A placeholder swap re-adds the row under the same id; with the window
	// hidden (background throttling) its first progress lands in the same batch.
	it('keeps an update for a row removed and re-added in the same batch', () => {
		const placeholder = makeItem({id: 'x', status: 'probing', job: {kind: 'unresolved', extractor: '', extractorKey: ''}, probeMode: 'video'})
		const swapped = makeItem({id: 'x', status: 'pending'})

		const result = applyQueueProjectionBatch(state([placeholder]), {removes: new Set(['x']), adds: [{items: [swapped], atIdx: 0}], updates: new Map([['x', {...swapped, status: 'done', progressPercent: 100}]])})

		expect(result.queue.map(item => [item.id, item.status])).toEqual([['x', 'done']])
	})

	it('still drops an update for a row removed for good', () => {
		const q1 = makeItem({id: 'q1', status: 'pending'})
		const result = applyQueueProjectionBatch(state([q1]), {removes: new Set(['q1']), adds: [], updates: new Map([['q1', {...q1, status: 'running'}]])})
		expect(result.queue).toEqual([])
	})

	it('orders removed, added, then updated events of one id within a flush', () => {
		const listeners: Partial<{added: (event: {items: QueueItem[]; atIdx: number}) => void; updated: (event: {item: QueueItem}) => void; removed: (event: {itemId: string}) => void}> = {}
		const events: QueueProjectionBindings = {
			onSnapshot: () => vi.fn(),
			onAdded: listener => {
				listeners.added = listener
				return vi.fn()
			},
			onUpdated: listener => {
				listeners.updated = listener
				return vi.fn()
			},
			onRemoved: listener => {
				listeners.removed = listener
				return vi.fn()
			},
			onScheduler: () => vi.fn(),
			onTransfer: () => vi.fn()
		}
		const placeholder = makeItem({id: 'x', status: 'probing', job: {kind: 'unresolved', extractor: '', extractorKey: ''}, probeMode: 'video'})
		let current = {...state([placeholder]), settings: {common: {successfulDownloadCount: 0}}}
		const scheduled: (() => void)[] = []
		bindQueueProjection({events, get: () => current, set: patcher => (current = {...current, ...patcher(current)}), schedule: callback => scheduled.push(callback), readSuccessfulDownloadCount: () => 0, onDoneIncrements: vi.fn()})

		// A stale update before the swap must not outlive it.
		listeners.updated?.({item: {...placeholder, title: 'stale'}})
		listeners.removed?.({itemId: 'x'})
		const swapped = makeItem({id: 'x', status: 'pending', title: 'Swapped'})
		listeners.added?.({items: [swapped], atIdx: 0})
		listeners.updated?.({item: {...swapped, status: 'running', progressPercent: 40}})
		for (const flush of scheduled) flush()

		expect(current.queue.map(item => [item.id, item.status, item.title, item.progressPercent])).toEqual([['x', 'running', 'Swapped', 40]])
	})

	it('drops a row added and removed within one flush', () => {
		const listeners: Partial<{added: (event: {items: QueueItem[]; atIdx: number}) => void; removed: (event: {itemId: string}) => void}> = {}
		const events: QueueProjectionBindings = {
			onSnapshot: () => vi.fn(),
			onAdded: listener => {
				listeners.added = listener
				return vi.fn()
			},
			onUpdated: () => vi.fn(),
			onRemoved: listener => {
				listeners.removed = listener
				return vi.fn()
			},
			onScheduler: () => vi.fn(),
			onTransfer: () => vi.fn()
		}
		let current = {...state([]), settings: {common: {successfulDownloadCount: 0}}}
		const scheduled: (() => void)[] = []
		bindQueueProjection({events, get: () => current, set: patcher => (current = {...current, ...patcher(current)}), schedule: callback => scheduled.push(callback), readSuccessfulDownloadCount: () => 0, onDoneIncrements: vi.fn()})

		listeners.added?.({items: [makeItem({id: 'gone', status: 'probing', job: {kind: 'unresolved', extractor: '', extractorKey: ''}, probeMode: 'video'})], atIdx: 0})
		listeners.removed?.({itemId: 'gone'})
		for (const flush of scheduled) flush()

		expect(current.queue).toEqual([])
	})

	it('binds transfer events to the queueTransfers state field, whole each time', () => {
		const listeners: Partial<{transfer: (event: QueueTransferEventPayload) => void}> = {}
		const events: QueueProjectionBindings = {
			onSnapshot: () => vi.fn(),
			onAdded: () => vi.fn(),
			onUpdated: () => vi.fn(),
			onRemoved: () => vi.fn(),
			onScheduler: () => vi.fn(),
			onTransfer: listener => {
				listeners.transfer = listener
				return vi.fn()
			}
		}
		let current = {...state([makeItem({id: 'q1', status: 'running'}), makeItem({id: 'q2', status: 'running'})]), settings: {common: {successfulDownloadCount: 0}}}

		bindQueueProjection({events, get: () => current, set: patcher => (current = {...current, ...patcher(current)}), schedule: callback => callback(), readSuccessfulDownloadCount: () => 0, onDoneIncrements: vi.fn()})

		listeners.transfer?.({items: {q1: {speedBps: 1_000, etaSeconds: 4}, q2: {speedBps: 500}}})
		expect(current.queueTransfers).toEqual({q1: {speedBps: 1_000, etaSeconds: 4}, q2: {speedBps: 500}})

		// q2 stopped reporting: it is absent from the payload, so it is gone from
		// state rather than left on its last reading.
		listeners.transfer?.({items: {q1: {speedBps: 1_200}}})
		expect(current.queueTransfers).toEqual({q1: {speedBps: 1_200}})

		listeners.transfer?.({items: {}})
		expect(current.queueTransfers).toEqual({})
	})

	it('a snapshot drops the rates read before it', () => {
		expect(projectQueueSnapshot({items: [makeItem({id: 'q1', status: 'running'})], schedulerPaused: false}).queueTransfers).toEqual({})
	})

	it('transfer events stop reaching state once the projection unbinds', () => {
		const listeners: Partial<{transfer: (event: QueueTransferEventPayload) => void}> = {}
		const unbindTransfer = vi.fn()
		const events: QueueProjectionBindings = {
			onSnapshot: () => vi.fn(),
			onAdded: () => vi.fn(),
			onUpdated: () => vi.fn(),
			onRemoved: () => vi.fn(),
			onScheduler: () => vi.fn(),
			onTransfer: listener => {
				listeners.transfer = listener
				return unbindTransfer
			}
		}
		let current = {...state([makeItem({id: 'q1', status: 'running'})]), settings: {common: {successfulDownloadCount: 0}}}

		const unbind = bindQueueProjection({events, get: () => current, set: patcher => (current = {...current, ...patcher(current)}), schedule: callback => callback(), readSuccessfulDownloadCount: () => 0, onDoneIncrements: vi.fn()})
		unbind()

		expect(unbindTransfer).toHaveBeenCalledOnce()
		listeners.transfer?.({items: {q1: {speedBps: 9}}})
		expect(current.queueTransfers).toEqual({})
	})
})
