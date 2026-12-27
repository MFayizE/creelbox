import {QUEUE_STATUS} from '@shared/schemas.js'
import {sourceItemSchema} from '@shared/sourceItem.js'
import type {QueueItem} from '@shared/types.js'
import {withStoredHold, type AndroidQueueRow} from './queueHolds.js'

const QUEUE_STORAGE_KEY = 'creelbox:android:queue:v1'
const QUEUE_STORAGE_VERSION = 1
const MAX_STORED_ROWS = 150

function isValidStoredRow(value: unknown): value is AndroidQueueRow {
	if (typeof value !== 'object' || value === null) return false
	const rec = value as Record<string, unknown>
	return typeof rec.id === 'string' && rec.id.length > 0 && typeof rec.url === 'string' && rec.url.length > 0 && typeof rec.status === 'string' && rec.status.length > 0 && typeof rec.job === 'object' && rec.job !== null
}

const isFinished = (row: QueueItem): boolean => row.status === QUEUE_STATUS.done || row.status === QUEUE_STATUS.cancelled

/**
 * The rows to store, in their order: every row that still needs something, and
 * in the room they leave, the rows that finished last. The room is limited, not
 * the waiting rows: losing one of those loses a download.
 */
export function selectRowsToPersist(rows: readonly QueueItem[], limit = MAX_STORED_ROWS): QueueItem[] {
	const finished = rows.filter(isFinished)
	const room = Math.max(0, limit - (rows.length - finished.length))
	if (finished.length <= room) return [...rows]
	const endedAt = (row: QueueItem): string => row.finishedAt ?? ''
	// Sorting keeps rows that ended together in their order, so the later of them stay.
	const oldestFirst = finished.sort((a, b) => (endedAt(a) < endedAt(b) ? -1 : endedAt(a) > endedAt(b) ? 1 : 0))
	const dropped = new Set(oldestFirst.slice(0, finished.length - room))
	return rows.filter(row => !dropped.has(row))
}

// A stored row whose item cannot be read is still a row for its link.
function withValidSourceItem(row: AndroidQueueRow): AndroidQueueRow {
	if (!('sourceItem' in row)) return row
	const {sourceItem, ...rest} = row
	const parsed = sourceItemSchema.safeParse(sourceItem)
	return parsed.success ? {...rest, sourceItem: parsed.data} : rest
}

/** The stored rows, or null when there are some that cannot be read. */
export function readPersistedQueue(): AndroidQueueRow[] | null {
	try {
		const raw = window.localStorage.getItem(QUEUE_STORAGE_KEY)
		if (!raw) return []
		const parsed: unknown = JSON.parse(raw)
		const list = Array.isArray(parsed) ? parsed : typeof parsed === 'object' && parsed !== null && (parsed as Record<string, unknown>).version === QUEUE_STORAGE_VERSION && Array.isArray((parsed as Record<string, unknown>).items) ? ((parsed as Record<string, unknown>).items as unknown[]) : null
		if (!list) return null
		// A `running` row stays so until the bridge has asked the native side what became of it.
		return list.filter(isValidStoredRow).map(row => withStoredHold(withValidSourceItem(row)))
	} catch {
		return null
	}
}

let persistQueueTimer: number | null = null
// What the storage does not have yet. A failed write leaves it here for the next one.
let pendingPersistItems: readonly QueueItem[] | null = null

const WARNING_QUIET_MS = 5 * 60_000
const saveFailedListeners = new Set<() => void>()
// Why the last write failed, or null when it did not.
let failure: string | null = null
let warnedAt: number | null = null

// Every change writes, so a full storage fails again and again: said once, then every five minutes.
function warnOfFailedWrite(): void {
	const now = Date.now()
	if (failure === null || saveFailedListeners.size === 0 || (warnedAt !== null && now - warnedAt < WARNING_QUIET_MS)) return
	warnedAt = now
	console.error('[queue] could not be saved', failure)
	for (const listener of saveFailedListeners) listener()
}

/** Hears that the queue could not be stored, also when that was before it listened. */
export function onQueueSaveFailed(listener: () => void): () => void {
	saveFailedListeners.add(listener)
	warnOfFailedWrite()
	return () => saveFailedListeners.delete(listener)
}

/** Stores what is not stored yet. True when the storage has the whole queue. */
export function flushPersistedQueue(): boolean {
	if (persistQueueTimer !== null) {
		window.clearTimeout(persistQueueTimer)
		persistQueueTimer = null
	}
	if (!pendingPersistItems) return true
	try {
		window.localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify({version: QUEUE_STORAGE_VERSION, items: selectRowsToPersist(pendingPersistItems)}))
		pendingPersistItems = null
		failure = null
		return true
	} catch (error) {
		// The name alone: a message is not ours, and could quote what was to be stored.
		failure = error instanceof DOMException || error instanceof Error ? error.name : 'unknown'
		warnOfFailedWrite()
		return false
	}
}

export function savePersistedQueue(items: readonly QueueItem[]): boolean {
	pendingPersistItems = items
	return flushPersistedQueue()
}

/** Writing takes the whole list each time, which is work for a slow phone. A percentage may be some seconds old. */
const PROGRESS_WAIT_MS = 5000

/** For changes that come many times a second and may be lost, such as progress. */
export function schedulePersistedQueue(items: readonly QueueItem[]): void {
	pendingPersistItems = items
	persistQueueTimer ??= window.setTimeout(flushPersistedQueue, PROGRESS_WAIT_MS)
}

if (typeof window !== 'undefined') {
	window.addEventListener('pagehide', flushPersistedQueue)
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'hidden') flushPersistedQueue()
	})
}
