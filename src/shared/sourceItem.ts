// One item of a post that holds several: an Instagram carousel is one link
// with several videos, and yt-dlp gives every one of them the post's own URL.
// A row for one of them carries which it is, so the queue can tell it from the
// others and a download fetches it alone. A row whose URL is its own has none.

import {z} from 'zod'
import type {SourceItem} from 'yt-dlp-bridge'

export type {SourceItem} from 'yt-dlp-bridge'

/** Shown raw only where no translation applies (`errors.sourceItemMissing`), and in logs. */
export const SOURCE_ITEM_MISSING_MESSAGE = 'This item is no longer at that position in the post'

// The same contract as the bridge, which turns the id into a yt-dlp filter and
// throws on one it cannot carry: a line feed, a NUL, or text that is not valid
// Unicode (half of a surrogate pair).
function canAskForId(id: string): boolean {
	return id.length > 0 && !id.includes('\n') && !id.includes('\0') && !/\p{Surrogate}/u.test(id)
}

export const sourceItemSchema = z.object({
	// The item's place in the post, from 1.
	index: z.number().int().min(1),
	id: z.string().refine(canAskForId, 'an item id must be non-empty valid text without a line feed or NUL').optional()
})

/**
 * What makes a row the same download as another: its URL, and for an item of a
 * post also which item. An item is its id wherever it now sits, and its
 * position when it has none. An ordinary row's key is its URL.
 */
export function sourceKey(row: {url: string; sourceItem?: SourceItem}): string {
	const {url, sourceItem} = row
	if (!sourceItem) return url
	// No URL holds a NUL, so an item's key never equals a URL.
	return `${url}\0${sourceItem.id === undefined ? `#${sourceItem.index}` : `=${sourceItem.id}`}`
}

// What of a playlist entry says whether it is an item of a post. Not the entry
// type itself: `./types` reaches this module through the job schema.
interface ListedEntry {
	id: string
	url: string
	videoId: string | null
	playlistIndex: number
	sourceItem?: SourceItem
}

/**
 * Names the items of a post: the entries that share one URL while being
 * different media. A list that repeats one video (a mix) shares the URL and the
 * id, so it is left alone, as is every entry with a URL of its own. Runs on
 * the whole list, before anything is picked from it or cut off.
 */
export function withSourceItems<T extends ListedEntry>(entries: readonly T[]): T[] {
	const mediaByUrl = new Map<string, Set<string>>()
	for (const {id, url, videoId} of entries) {
		const media = mediaByUrl.get(url) ?? new Set()
		// Without an id nothing says two entries are the same: each counts.
		mediaByUrl.set(url, media.add(videoId === null ? `row ${id}` : `id ${videoId}`))
	}
	return entries.map(entry => {
		if ((mediaByUrl.get(entry.url)?.size ?? 0) < 2) return entry
		const {playlistIndex: index, videoId} = entry
		const sourceItem = sourceItemSchema.safeParse(videoId !== null && canAskForId(videoId) ? {index, id: videoId} : {index})
		return sourceItem.success ? {...entry, sourceItem: sourceItem.data} : entry
	})
}
