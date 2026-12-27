import type {QueueItem} from '@shared/types.js'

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
