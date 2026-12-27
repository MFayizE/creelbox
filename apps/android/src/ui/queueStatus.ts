import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'

/** What a row says about itself, in the list and in its details. */
export function statusLabel(item: QueueItem): string {
	switch (item.status) {
		case QUEUE_STATUS.running:
			return item.progressPercent <= 0 ? 'Fetching…' : `${Math.round(item.progressPercent)}%`
		case QUEUE_STATUS.probing:
			return 'Checking…'
		case QUEUE_STATUS.pending:
			return 'Queued'
		case QUEUE_STATUS.needsChoice:
			return 'Choose format'
		case QUEUE_STATUS.pausedActive:
		case QUEUE_STATUS.pausedHeld:
			return 'Paused'
		case QUEUE_STATUS.done:
			return 'Saved'
		case QUEUE_STATUS.error:
			return 'Failed'
		case QUEUE_STATUS.cancelled:
			return 'Cancelled'
	}
}
