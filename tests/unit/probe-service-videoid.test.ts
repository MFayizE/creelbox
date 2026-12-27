// @vitest-environment node
import {describe, expect, it} from 'vite-plus/test'
import {mapPlaylistEntries} from '@main/services/probePlaylistEntries.js'
import type {InfoDict} from 'yt-dlp-bridge/info'

/** Minimal yt-dlp row — only fields read by mapPlaylistEntries. */
function playlistEntryFixture(row: {id?: string; title: string; url: string; playlist_index: number}) {
	return row
}

describe('mapPlaylistEntries — videoId', () => {
	it('exposes the raw yt-dlp id as videoId', () => {
		const entry = playlistEntryFixture({id: 'dQw4w9WgXcQ', title: 'Rick', url: 'https://youtu.be/dQw4w9WgXcQ', playlist_index: 1}) as InfoDict
		const out = mapPlaylistEntries([entry], 'https://youtube.com/playlist?list=x', 'youtube')
		expect(out[0].videoId).toBe('dQw4w9WgXcQ')
	})

	it('sets videoId null when the entry has no id', () => {
		const entry = playlistEntryFixture({title: 'No id', url: 'https://example.com/v/1', playlist_index: 1}) as InfoDict
		const out = mapPlaylistEntries([entry], 'https://example.com/list', 'generic')
		expect(out[0].videoId).toBeNull()
	})
})

describe('mapPlaylistEntries — placeholder titles', () => {
	it('marks a flat Bilibili entry with no title as a placeholder', () => {
		const entry = {ie_key: 'BiliBili', _type: 'url', url: 'https://www.bilibili.com/video/BV1bK411W797?p=1'} as unknown as InfoDict
		const out = mapPlaylistEntries([entry], 'https://www.bilibili.com/video/BV1bK411W797', 'generic')
		expect(out).toHaveLength(1)
		expect(out[0].title).toBe('Untitled · #1')
		expect(out[0].titleIsPlaceholder).toBe(true)
	})

	it('does not mark a real title as a placeholder', () => {
		const entry = playlistEntryFixture({id: 'dQw4w9WgXcQ', title: 'Rick', url: 'https://youtu.be/dQw4w9WgXcQ', playlist_index: 1}) as InfoDict
		const out = mapPlaylistEntries([entry], 'https://youtube.com/playlist?list=x', 'youtube')
		expect(out[0].titleIsPlaceholder).toBeUndefined()
	})

	it('does not mark a site-provided id hint as a placeholder', () => {
		const entry = {_type: 'url', id: 'UCBR8-60-B28hp2BmDPdntcQ', url: 'https://www.youtube.com/channel/UCBR8-60-B28hp2BmDPdntcQ'} as unknown as InfoDict
		const out = mapPlaylistEntries([entry], 'https://www.youtube.com/playlist?list=x', 'youtube')
		expect(out[0].title).toMatch(/^Channel · /)
		expect(out[0].titleIsPlaceholder).toBeUndefined()
	})
})

describe('thumbnail scheme normalization', () => {
	// The renderer CSP is `img-src 'self' data: https:`. Bilibili hands back
	// http://i0.hdslb.com/... which the renderer then refuses to load, so the
	// picker showed a broken image. Upgrading here beats widening the CSP.
	it('upgrades http thumbnails to https on playlist entries', () => {
		const entries = mapPlaylistEntries([{_type: 'url', url: 'https://www.bilibili.com/video/BV1?p=1', thumbnail: 'http://i0.hdslb.com/bfs/archive/abc.png'}], 'https://www.bilibili.com/video/BV1', 'BiliBili')
		expect(entries[0]?.thumbnail).toBe('https://i0.hdslb.com/bfs/archive/abc.png')
	})

	it('leaves https and data thumbnails untouched', () => {
		const entries = mapPlaylistEntries(
			[
				{_type: 'url', url: 'https://youtu.be/a', thumbnail: 'https://i.ytimg.com/vi/a/hq.jpg'},
				{_type: 'url', url: 'https://youtu.be/b', thumbnail: 'data:image/png;base64,iVBOR'}
			],
			'https://youtube.com/playlist?list=PL1',
			'youtube:tab'
		)
		expect(entries[0]?.thumbnail).toBe('https://i.ytimg.com/vi/a/hq.jpg')
		expect(entries[1]?.thumbnail).toBe('data:image/png;base64,iVBOR')
	})
})

describe('mapPlaylistEntries — items of a post', () => {
	const POST = 'https://www.instagram.com/p/post/'
	const media = (id: string, playlist_index?: number): InfoDict => ({id, title: 'Video by someone', webpage_url: POST, formats: [], ...(playlist_index === undefined ? {} : {playlist_index})})

	it('names each item of a post by its id and position', () => {
		expect(mapPlaylistEntries([media('a', 1), media('b', 2), media('c', 3)], POST, 'Instagram').map(entry => entry.sourceItem)).toEqual([
			{index: 1, id: 'a'},
			{index: 2, id: 'b'},
			{index: 3, id: 'c'}
		])
	})

	it("keeps yt-dlp's own positions when only part of the post was loaded", () => {
		expect(mapPlaylistEntries([media('d', 4), media('e', 5)], POST, 'Instagram').map(entry => entry.sourceItem?.index)).toEqual([4, 5])
	})

	it('counts an entry without a URL, so the positions after it stay right', () => {
		const noUrl = {id: 'x', title: 'No URL'} as unknown as InfoDict
		expect(mapPlaylistEntries([media('a'), noUrl, media('c')], POST, 'Instagram').map(entry => entry.sourceItem)).toEqual([
			{index: 1, id: 'a'},
			{index: 3, id: 'c'}
		])
	})

	it('names nothing in a YouTube playlist, or in a mix that repeats a video', () => {
		const video = (id: string, playlist_index: number): InfoDict => playlistEntryFixture({id, title: id, url: `https://www.youtube.com/watch?v=${id}`, playlist_index})
		const entries = mapPlaylistEntries([video('aaaaaaaaaaa', 1), video('bbbbbbbbbbb', 2), video('aaaaaaaaaaa', 3)], 'https://www.youtube.com/watch?v=aaaaaaaaaaa&list=RDaaaaaaaaaaa', 'youtube')
		expect(entries).toHaveLength(3)
		expect(entries.every(entry => !('sourceItem' in entry))).toBe(true)
	})
})

describe('mapPlaylistEntries — part of a playlist (M-223)', () => {
	const flat = (id: string): InfoDict => ({_type: 'url', id, title: id, url: `https://www.youtube.com/watch?v=${id}`})
	const numbers = (requestedEntries?: unknown): number[] => mapPlaylistEntries([flat('aaaaaaaaaaa'), flat('bbbbbbbbbbb')], 'https://www.youtube.com/playlist?list=PL1', 'youtube', requestedEntries).map(entry => entry.playlistIndex)

	it("numbers the rows by yt-dlp's own positions in the playlist", () => {
		expect(numbers([51, 52])).toEqual([51, 52])
	})

	it('counts from 1 when the whole playlist was listed or the positions cannot be read', () => {
		expect(numbers()).toEqual([1, 2])
		expect(numbers('51-52')).toEqual([1, 2])
	})
})
