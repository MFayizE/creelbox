// One entry of a URL that yt-dlp extracts as a playlist, such as one photo or
// video of a post. `--no-playlist` does not narrow such a URL to one entry.
export interface SourceItem {
	// 1-based position in the playlist, as yt-dlp's `playlist_index`.
	index: number
	// The entry's yt-dlp `id`. When given, the run stops (exit code 101) if the
	// entry now at `index` has another id, instead of downloading that one.
	id?: string
}

// yt-dlp splits a filter on `&` unless it is written `\&`, and strips outer
// spaces from an unquoted value. In a quoted one, `\'` stands for the quote;
// any other backslash is literal, even just before the closing quote.
function idFilter(id: string): string {
	if (typeof id !== 'string') throw new Error('sourceItem.id must be a string')
	if (id === '') throw new Error('sourceItem.id must not be empty')
	// The value pattern is `.+?`, and `.` matches any character but this one.
	if (id.includes('\n')) throw new Error('sourceItem.id must not contain a line feed')
	// No process argument can hold a NUL, and Node replaces a lone surrogate.
	if (id.includes('\0')) throw new Error('sourceItem.id must not contain a NUL character')
	if (/\p{Surrogate}/u.test(id)) throw new Error('sourceItem.id must be valid Unicode')
	return `id = '${id.replace(/[&']/g, String.raw`\$&`)}'`
}

export function sourceItemArgs(item: SourceItem | undefined): string[] {
	if (item === undefined) return []
	// Only an omitted item may plan the whole URL.
	if (item === null) throw new Error('sourceItem must be an object')
	if (!Number.isSafeInteger(item.index) || item.index < 1) throw new Error('sourceItem.index must be a whole number of 1 or more')
	// The playlist's own info-json and thumbnail would land beside the item's files.
	const args = ['--playlist-items', String(item.index), '--no-write-playlist-metafiles']
	if (item.id !== undefined) args.push('--break-match-filters', idFilter(item.id))
	return args
}
