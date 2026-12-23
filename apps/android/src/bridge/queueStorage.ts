import {QUEUE_STATUS} from '@shared/schemas.js'
import {sourceItemSchema} from '@shared/sourceItem.js'
import type {QueueItem} from '@shared/types.js'

const QUEUE_STORAGE_KEY = 'creelbox:android:queue:v1'

// A stored row whose item cannot be read is still a row for its link.
function withValidSourceItem(row: QueueItem): QueueItem {
	if (!('sourceItem' in row)) return row
	const {sourceItem, ...rest} = row
	const parsed = sourceItemSchema.safeParse(sourceItem)
	return parsed.success ? {...rest, sourceItem: parsed.data} : rest
}

export function readPersistedQueue(): QueueItem[] {
	try {
		const raw = window.localStorage.getItem(QUEUE_STORAGE_KEY)
		if (!raw) return []
		const parsed: unknown = JSON.parse(raw)
		if (!Array.isArray(parsed)) return []
		// Crash recovery: any item that was `running` when Android killed the process
		// resumes safely as `paused-active` rather than looking stuck.
		return (parsed as QueueItem[]).map(withValidSourceItem).map(item => (item.status === QUEUE_STATUS.running ? {...item, status: QUEUE_STATUS.pausedActive, progressDetail: 'Paused after app restart'} : item))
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
