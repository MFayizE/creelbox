import {admitAgainstLive} from '@shared/queueActions.js'
import {selectClearCompletedIds, selectClearFailedAndCancelledIds} from '@shared/queueCommandTargets.js'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'

export type ClearScope = 'done' | 'failed-and-cancelled'

export function isClearableForScope(item: QueueItem, scope: ClearScope): boolean {
	if (scope === 'done') return selectClearCompletedIds([item]).length === 1
	return selectClearFailedAndCancelledIds([item]).length === 1
}

/** Removes the scope's rows one by one; returns each with the index it had, for Undo. */
export function removeClearable(items: () => readonly QueueItem[], remove: (itemId: string) => void, scope: ClearScope): {item: QueueItem; index: number}[] {
	const removed: {item: QueueItem; index: number}[] = []
	for (const {id} of items().filter(item => isClearableForScope(item, scope))) {
		const index = items().findIndex(item => item.id === id)
		const latest = items()[index]
		if (!latest || !isClearableForScope(latest, scope)) continue
		removed.push({item: latest, index})
		remove(id)
	}
	return removed
}

/**
 * Returns another live row sharing the same canonical URL (if any) so retry()
 * enforces the same duplicate-live-URL guard as add().
 */
export function findDuplicateLiveRowForRetry(item: QueueItem, items: readonly QueueItem[]): QueueItem | undefined {
	const others = items.filter(candidate => candidate.id !== item.id)
	const admission = admitAgainstLive([item], others)
	if (!admission.ok) {
		return others.find(candidate => candidate.url === admission.duplicate.url && candidate.status !== QUEUE_STATUS.done && candidate.status !== QUEUE_STATUS.cancelled && candidate.status !== QUEUE_STATUS.error) ?? admission.duplicate
	}
	if (admission.skippedAlreadyQueued > 0) {
		return others.find(candidate => candidate.url === item.url && candidate.status !== QUEUE_STATUS.done && candidate.status !== QUEUE_STATUS.cancelled && candidate.status !== QUEUE_STATUS.error)
	}
	return undefined
}

export const DEFAULT_UNDO_WINDOW_MS = 8_000

/**
 * Holds best-effort artifact cleanups during an Undo window. Any pending
 * cleanup is cancelled if the user undoes the removal, runs automatically when
 * the timer expires, or flushes synchronously on quit so no temp folder leaks.
 */
export class DeferredCleanup {
	private readonly pending = new Map<string, {item: QueueItem; timer: ReturnType<typeof setTimeout>; run: (item: QueueItem) => Promise<void>}>()

	constructor(private readonly windowMs: number = DEFAULT_UNDO_WINDOW_MS) {}

	schedule(item: QueueItem, run: (item: QueueItem) => Promise<void>): void {
		this.cancel(item.id)
		const timer = setTimeout(() => {
			const entry = this.pending.get(item.id)
			if (!entry) return
			this.pending.delete(item.id)
			void entry.run(entry.item)
		}, this.windowMs)
		timer.unref?.()
		this.pending.set(item.id, {item, timer, run})
	}

	cancel(itemId: string): boolean {
		const entry = this.pending.get(itemId)
		if (!entry) return false
		clearTimeout(entry.timer)
		this.pending.delete(itemId)
		return true
	}

	get size(): number {
		return this.pending.size
	}

	async flushAll(): Promise<void> {
		const entries = [...this.pending.values()]
		this.pending.clear()
		for (const entry of entries) {
			clearTimeout(entry.timer)
			await entry.run(entry.item)
		}
	}
}
