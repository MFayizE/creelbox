import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {parseNativeEntries, type NativeDownloadResult} from './androidEnginePlugin.js'

/**
 * One row per item of the post that `row` turned out to be, each with the
 * settings `row` was queued with. The first keeps its id. Empty when the answer
 * does not say which item each is: such a row would only be the whole post again.
 */
export function rowsForPost(row: QueueItem, answer: NativeDownloadResult): QueueItem[] {
	const page = answer.webpageUrl ?? row.url
	const entries = parseNativeEntries(answer.entries, page)
	if (entries.some(entry => !entry.sourceItem && (entry.url === page || entry.url === row.url))) return []
	return entries.map((entry, i) => ({
		...row,
		id: i === 0 ? row.id : `${row.id}-${i + 1}`,
		url: entry.url,
		title: entry.title,
		thumbnail: entry.thumbnail,
		status: QUEUE_STATUS.pending,
		progressPercent: 0,
		progressDetail: 'Queued…',
		lastStatus: null,
		error: null,
		finishedAt: null,
		lastJobId: undefined,
		artifacts: [],
		playlistGroupId: row.playlistGroupId ?? answer.playlistTitle,
		...(entry.sourceItem ? {sourceItem: entry.sourceItem} : {})
	}))
}
