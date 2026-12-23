import {sourceItemSchema} from '@shared/sourceItem.js'
import type {QueueItem} from '@shared/types.js'
import {withStoredHold, type AndroidQueueRow} from './queueHolds.js'

const QUEUE_STORAGE_KEY = 'creelbox:android:queue:v1'

// A stored row whose item cannot be read is still a row for its link.
function withValidSourceItem(row: AndroidQueueRow): AndroidQueueRow {
	if (!('sourceItem' in row)) return row
	const {sourceItem, ...rest} = row
	const parsed = sourceItemSchema.safeParse(sourceItem)
	return parsed.success ? {...rest, sourceItem: parsed.data} : rest
}

export function readPersistedQueue(): AndroidQueueRow[] {
	try {
		const raw = window.localStorage.getItem(QUEUE_STORAGE_KEY)
		if (!raw) return []
		const parsed: unknown = JSON.parse(raw)
		if (!Array.isArray(parsed)) return []
		// A `running` row stays so until the bridge has asked the native side what became of it.
		return (parsed as AndroidQueueRow[]).map(row => withStoredHold(withValidSourceItem(row)))
	} catch {
		return []
	}
}

let persistQueueTimer: number | null = null
let pendingPersistItems: readonly QueueItem[] | null = null

function flushPersistedQueue(): void {
	if (persistQueueTimer !== null) {
		window.clearTimeout(persistQueueTimer)
		persistQueueTimer = null
	}
	if (!pendingPersistItems) return
	const snapshot = pendingPersistItems
	pendingPersistItems = null
	try {
		window.localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(snapshot.slice(0, 150)))
	} catch {
		// Ignore quota errors
	}
}

export function savePersistedQueue(items: readonly QueueItem[], immediate = true): void {
	pendingPersistItems = items
	if (immediate) {
		flushPersistedQueue()
		return
	}
	if (persistQueueTimer !== null) return
	persistQueueTimer = window.setTimeout(() => {
		persistQueueTimer = null
		flushPersistedQueue()
	}, 600)
}

if (typeof window !== 'undefined') {
	window.addEventListener('pagehide', flushPersistedQueue)
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'hidden') flushPersistedQueue()
	})
}
