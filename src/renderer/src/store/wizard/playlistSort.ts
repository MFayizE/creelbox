import type {PlaylistEntry, PlaylistSortMode} from '@shared/types.js'

/**
 * View-order for the playlist picker. Never mutates the input and never
 * recomputes `id` / `playlistIndex` — those are immutable probe-order identity
 * (mixes repeat the same video, so selection keys on per-row ids). Sorting only
 * changes render/submission order.
 *
 * Rows without the sort key (`timestamp` or `duration`) sort last, stable
 * among themselves in api order.
 */
export function sortPlaylistEntries(entries: readonly PlaylistEntry[], mode: PlaylistSortMode): PlaylistEntry[] {
	if (mode === 'api') return [...entries]
	if (mode === 'duration-asc') {
		return entries.toSorted((a, b) => {
			const da = a.duration !== undefined && Number.isFinite(a.duration) ? a.duration : undefined
			const db = b.duration !== undefined && Number.isFinite(b.duration) ? b.duration : undefined
			if (da === undefined || db === undefined) return Number(da === undefined) - Number(db === undefined)
			return da - db
		})
	}
	// toSorted is stable, so ties keep api order.
	return entries.toSorted((a, b) => {
		const ta = a.timestamp
		const tb = b.timestamp
		if (ta === undefined || tb === undefined) return Number(ta === undefined) - Number(tb === undefined)
		return mode === 'upload-asc' ? ta - tb : tb - ta
	})
}

/**
 * The order the list shows and the queue takes. Pasted links keep the order they
 * were pasted in unless sorted by length, the one sort a batch offers: an upload
 * sort left over from an earlier playlist does not apply to them.
 */
export function orderPlaylistEntries(entries: readonly PlaylistEntry[], mode: PlaylistSortMode, isBulk: boolean): PlaylistEntry[] {
	return sortPlaylistEntries(entries, isBulk && mode !== 'duration-asc' ? 'api' : mode)
}

/**
 * Filters playlist or bulk items case-insensitively across title, uploader, and URL.
 */
export function filterPlaylistEntries(entries: readonly PlaylistEntry[], rawQuery: string): PlaylistEntry[] {
	const query = rawQuery.trim().toLowerCase()
	if (!query) return [...entries]
	return entries.filter(entry => entry.title.toLowerCase().includes(query) || (entry.uploader?.toLowerCase().includes(query) ?? false) || entry.url.toLowerCase().includes(query))
}
