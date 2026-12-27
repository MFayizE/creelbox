// Downloads tab column widths. The table always fills its card, so a width is
// a share, not a size: each rendered column gets its share of the sum of the
// rendered columns' shares. Resizing trades width between a column and its
// right neighbour, so the dragged edge follows the pointer and no other column
// moves.

import type {QueueTableColumnId} from '@shared/schemas.js'

export type QueueColumnWidths = Record<QueueTableColumnId, number>

// The default visible set (all but Finished) adds up to 100. The title gets the
// most: it is what tells one row from another. Status holds the longest status
// words of every language, and Actions a failed row's Retry beside its two icons.
export const DEFAULT_QUEUE_COLUMN_WIDTHS: QueueColumnWidths = {title: 21, status: 17, progressPercent: 10, formatLabel: 13, outputDir: 6, artifacts: 7, fileSize: 7, addedAt: 7, finishedAt: 7, actions: 12}

// The defaults up to 1.0.2, which cut the title after a word or two. Sorting the
// table once stored them, so stored ones that nobody changed follow the new.
const OLD_DEFAULT_WIDTHS: QueueColumnWidths = {title: 19, status: 17, progressPercent: 10, formatLabel: 13, outputDir: 10, artifacts: 6, fileSize: 7, addedAt: 7, finishedAt: 8, actions: 11}

export function withoutOldDefaultWidths(widths: QueueColumnWidths): QueueColumnWidths {
	return Object.entries(OLD_DEFAULT_WIDTHS).every(([id, width]) => widths[id as QueueTableColumnId] === width) ? DEFAULT_QUEUE_COLUMN_WIDTHS : widths
}

// Narrow enough to hide most of a label, wide enough to grab again.
const MIN_COLUMN_PX = 48

function totalShare(renderedIds: readonly QueueTableColumnId[], widths: QueueColumnWidths): number {
	return renderedIds.reduce((sum, id) => sum + widths[id], 0)
}

export function columnWidthPercents(renderedIds: readonly QueueTableColumnId[], widths: QueueColumnWidths): Partial<Record<QueueTableColumnId, number>> {
	const total = totalShare(renderedIds, widths)
	return Object.fromEntries(renderedIds.map(id => [id, total > 0 ? (widths[id] / total) * 100 : 100 / renderedIds.length]))
}

export interface ColumnPairResize {
	widths: QueueColumnWidths
	renderedIds: readonly QueueTableColumnId[]
	left: QueueTableColumnId
	right: QueueTableColumnId
	// Positive widens `left`, in the table's reading direction.
	deltaPx: number
	tableWidthPx: number
}

export function resizeColumnPair({widths, renderedIds, left, right, deltaPx, tableWidthPx}: ColumnPairResize): QueueColumnWidths {
	if (tableWidthPx <= 0) return widths
	const sharePerPx = totalShare(renderedIds, widths) / tableWidthPx
	const minShare = MIN_COLUMN_PX * sharePerPx
	const pair = widths[left] + widths[right]
	if (pair <= minShare * 2) return widths
	const nextLeft = Math.min(Math.max(widths[left] + deltaPx * sharePerPx, minShare), pair - minShare)
	return {...widths, [left]: nextLeft, [right]: pair - nextLeft}
}
