import {isLiveQueueItem} from '@shared/queueActions.js'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {isHeldFor} from '../bridge/queueHolds.js'

/** The order on the screen: the last pull on top. Rows of one pull share their time, so they keep their own order. */
export function newestFirst(rows: readonly QueueItem[]): QueueItem[] {
	const time = (row: QueueItem): string => row.addedAt ?? ''
	return rows.toSorted((a, b) => (time(a) < time(b) ? 1 : time(a) > time(b) ? -1 : 0))
}

/** Rows that take over one already shown (a post becoming its items) stay in its place. */
export function withAddedRows(shown: readonly QueueItem[], added: readonly QueueItem[]): QueueItem[] {
	const isReplaced = (row: QueueItem): boolean => added.some(item => item.id === row.id)
	const at = Math.max(0, shown.findIndex(isReplaced))
	return newestFirst([...shown.slice(0, at), ...added, ...shown.slice(at).filter(row => !isReplaced(row))])
}

export const BULK_ACTIONS = ['pause', 'resume', 'cancel', 'retry-failed', 'clear-failed', 'clear-finished'] as const
export type BulkAction = (typeof BULK_ACTIONS)[number]

const isPaused = (row: QueueItem): boolean => row.status === QUEUE_STATUS.pausedActive || row.status === QUEUE_STATUS.pausedHeld

const APPLIES: Record<BulkAction, (row: QueueItem) => boolean> = {
	// What waits for a connection goes on by itself, so it can be paused too.
	pause: row => row.status === QUEUE_STATUS.running || row.status === QUEUE_STATUS.pending || isHeldFor(row, 'network'),
	resume: isPaused,
	cancel: isLiveQueueItem,
	'retry-failed': row => row.status === QUEUE_STATUS.error,
	'clear-failed': row => row.status === QUEUE_STATUS.error || row.status === QUEUE_STATUS.cancelled,
	'clear-finished': row => row.status === QUEUE_STATUS.done
}

export const rowsFor = (action: BulkAction, rows: readonly QueueItem[]): QueueItem[] => rows.filter(APPLIES[action])

/** What the whole list can be told: the first thing at hand, the rest behind a button. */
export function bulkOffer(rows: readonly QueueItem[]): {first: BulkAction | null; more: BulkAction[]} {
	const possible = BULK_ACTIONS.filter(action => rows.some(APPLIES[action]))
	const works = rows.some(row => row.status === QUEUE_STATUS.running || row.status === QUEUE_STATUS.pending)
	const first = works ? 'pause' : possible.includes('resume') ? 'resume' : possible.includes('clear-finished') ? 'clear-finished' : null
	return {first, more: possible.filter(action => action !== first)}
}

export function bulkLabel(action: BulkAction, rows: readonly QueueItem[]): string {
	const count = rowsFor(action, rows).length
	switch (action) {
		case 'pause':
			return 'Pause all'
		case 'resume':
			return 'Resume all'
		case 'cancel':
			return `Cancel all (${count})`
		case 'retry-failed':
			return `Retry failed (${count})`
		case 'clear-failed': {
			const cancelled = rows.filter(row => row.status === QUEUE_STATUS.cancelled).length
			return `Clear ${cancelled === 0 ? 'failed' : cancelled === count ? 'cancelled' : 'failed and cancelled'} (${count})`
		}
		case 'clear-finished':
			return `Clear finished (${count})`
	}
}
