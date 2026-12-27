import {randomUUID} from 'node:crypto'
import type {QueueItem} from '@shared/types.js'
import {DEFAULT_UNDO_WINDOW_MS, findDuplicateLiveRowForRetry} from './queueClearAndRetry.js'

export interface UndoBatchEntry {
	item: QueueItem
	index: number
}

export interface UndoRemovalResult {
	undoId?: string
	count: number
}

/**
 * Holds removed queue row snapshots and their deferred artifact cleanups
 * keyed by an opaque token (`undoId`). Restoring cancels the timer so partial
 * files stay intact; expiring or flushing on quit runs the cleanup safely.
 */
export class QueueUndoStore {
	private readonly batches = new Map<string, {entries: UndoBatchEntry[]; timer: ReturnType<typeof setTimeout>; cleanup: (item: QueueItem) => Promise<void>}>()

	constructor(private readonly windowMs: number = DEFAULT_UNDO_WINDOW_MS) {}

	record(entries: readonly UndoBatchEntry[], cleanup: (item: QueueItem) => Promise<void>): string | undefined {
		if (entries.length === 0) return undefined
		const undoId = randomUUID()
		const timer = setTimeout(() => {
			void this.expire(undoId)
		}, this.windowMs)
		timer.unref?.()
		this.batches.set(undoId, {entries: [...entries], timer, cleanup})
		return undoId
	}

	take(undoId: string): UndoBatchEntry[] | null {
		const batch = this.batches.get(undoId)
		if (!batch) return null
		clearTimeout(batch.timer)
		this.batches.delete(undoId)
		return batch.entries
	}

	async expire(undoId: string): Promise<void> {
		const batch = this.batches.get(undoId)
		if (!batch) return
		clearTimeout(batch.timer)
		this.batches.delete(undoId)
		for (const entry of batch.entries) await batch.cleanup(entry.item)
	}

	/** The removed rows an undo can still bring back. */
	items(): QueueItem[] {
		return [...this.batches.values()].flatMap(batch => batch.entries.map(entry => entry.item))
	}

	get size(): number {
		return this.batches.size
	}

	async flushAll(): Promise<void> {
		const ids = [...this.batches.keys()]
		for (const id of ids) await this.expire(id)
	}
}

/** Inserts undone entries back at their original indices, skipping ID or live-URL duplicates. */
export function restoreUndoEntries(current: readonly QueueItem[], entries: readonly UndoBatchEntry[]): {items: QueueItem[]; restored: number} {
	const next = [...current]
	let restored = 0
	for (const entry of [...entries].sort((a, b) => a.index - b.index)) {
		if (next.some(item => item.id === entry.item.id)) continue
		if (findDuplicateLiveRowForRetry(entry.item, next)) continue
		next.splice(Math.min(Math.max(0, entry.index), next.length), 0, entry.item)
		restored++
	}
	return {items: next, restored}
}
