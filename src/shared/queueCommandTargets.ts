// Shared queue command target selection rules used by both production logic
// and the browser preview stand-in so they cannot drift (M-151).

import {QUEUE_STATUS} from './schemas.js'
import type {QueueItem} from './types.js'

type QueueStatus = QueueItem['status']

export interface QueueRowTarget {
	id: string
	status: QueueStatus
}

export function selectPauseTarget(row: QueueRowTarget | undefined): QueueStatus | null {
	if (!row) return null
	if (row.status === QUEUE_STATUS.running) return QUEUE_STATUS.pausedActive
	if (row.status === QUEUE_STATUS.pending) return QUEUE_STATUS.pausedHeld
	return null
}

export function selectResumeTarget(row: QueueRowTarget | undefined): QueueStatus | null {
	if (!row) return null
	if (row.status === QUEUE_STATUS.pausedActive || row.status === QUEUE_STATUS.pausedHeld) return QUEUE_STATUS.pending
	return null
}

export function selectClearCompletedIds(rows: readonly QueueRowTarget[]): string[] {
	return rows.filter(row => row.status === QUEUE_STATUS.done).map(row => row.id)
}

export function selectClearFailedAndCancelledIds(rows: readonly QueueRowTarget[]): string[] {
	return rows.filter(row => row.status === QUEUE_STATUS.error || row.status === QUEUE_STATUS.cancelled).map(row => row.id)
}
