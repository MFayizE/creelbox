import {describe, expect, it} from 'vite-plus/test'
import {sourceItemSchema, sourceKey, withSourceItems} from '@shared/sourceItem.js'
import type {PlaylistEntry} from '@shared/types.js'

const POST = 'https://www.instagram.com/p/post/'

function entry(overrides: Partial<PlaylistEntry> & Pick<PlaylistEntry, 'playlistIndex' | 'videoId'>): PlaylistEntry {
	return {id: `${overrides.playlistIndex}::${overrides.videoId ?? POST}`, url: POST, title: 'Video by someone', thumbnail: '', ...overrides}
}

const items = (entries: readonly PlaylistEntry[]): unknown[] => entries.map(e => e.sourceItem)

describe('sourceItemSchema', () => {
	// The bridge turns the id into a yt-dlp filter and throws on one it cannot
	// carry, so a saved row must never hold one the bridge would refuse.
	it.each([[{index: 1}], [{index: 3, id: 'BQ0dTpOhuHT'}], [{index: Number.MAX_SAFE_INTEGER, id: "a'b\\c&d 龍 🎬"}], [{index: 2, id: 'tab\tand\rreturn'}]])('accepts %j', value => {
		expect(sourceItemSchema.parse(value)).toEqual(value)
	})

	it.each([[{index: 0}], [{index: -1}], [{index: 1.5}], [{index: Number.MAX_SAFE_INTEGER + 1}], [{index: Number.NaN}], [{index: '1'}], [{id: 'a'}], [{index: 1, id: ''}], [{index: 1, id: 7}], [{index: 1, id: 'a\nb'}], [{index: 1, id: 'a\0b'}], [{index: 1, id: 'a\uD800b'}], [{index: 1, id: '\uDC00'}], [null]])(
		'refuses %j',
		value => {
			expect(sourceItemSchema.safeParse(value).success).toBe(false)
		}
	)
})

describe('sourceKey', () => {
	it('is the URL alone for an ordinary row', () => {
		expect(sourceKey({url: POST})).toBe(POST)
	})

	it('tells the items of one post apart, by id, or by position without one', () => {
		const keys = [sourceKey({url: POST}), sourceKey({url: POST, sourceItem: {index: 1, id: 'a'}}), sourceKey({url: POST, sourceItem: {index: 2, id: 'b'}}), sourceKey({url: POST, sourceItem: {index: 1}}), sourceKey({url: POST, sourceItem: {index: 2}}), sourceKey({url: POST, sourceItem: {index: 9, id: '1'}})]
		expect(new Set(keys).size).toBe(keys.length)
	})

	it('follows the id when an item moved to another position', () => {
		expect(sourceKey({url: POST, sourceItem: {index: 1, id: 'a'}})).toBe(sourceKey({url: POST, sourceItem: {index: 4, id: 'a'}}))
	})
})

describe('withSourceItems', () => {
	it('names every item of a post whose items share its URL', () => {
		expect(items(withSourceItems([entry({playlistIndex: 1, videoId: 'a'}), entry({playlistIndex: 2, videoId: 'b'})]))).toEqual([
			{index: 1, id: 'a'},
			{index: 2, id: 'b'}
		])
	})

	it('leaves a list whose videos have their own URLs alone', () => {
		const list = [entry({playlistIndex: 1, videoId: 'a', url: 'https://youtu.be/a'}), entry({playlistIndex: 2, videoId: 'b', url: 'https://youtu.be/b'})]
		expect(withSourceItems(list)).toEqual(list)
	})

	it('leaves a mix that repeats one video alone: the same URL and the same id', () => {
		const mix = [entry({playlistIndex: 1, videoId: 'a'}), entry({playlistIndex: 7, videoId: 'a'})]
		expect(withSourceItems(mix)).toEqual(mix)
	})

	it('names items without an id by position alone', () => {
		expect(items(withSourceItems([entry({playlistIndex: 1, videoId: null}), entry({playlistIndex: 2, videoId: null})]))).toEqual([{index: 1}, {index: 2}])
	})

	it('drops an id yt-dlp could not be asked for and keeps the position', () => {
		expect(items(withSourceItems([entry({playlistIndex: 1, videoId: 'a\nb'}), entry({playlistIndex: 2, videoId: 'b'})]))).toEqual([{index: 1}, {index: 2, id: 'b'}])
	})

	it('names only the entries that share a URL in a list that mixes both', () => {
		const list = [entry({playlistIndex: 1, videoId: 'own', url: 'https://example.com/own'}), entry({playlistIndex: 2, videoId: 'a'}), entry({playlistIndex: 3, videoId: 'b'})]
		expect(items(withSourceItems(list))).toEqual([undefined, {index: 2, id: 'a'}, {index: 3, id: 'b'}])
	})

	it('never names a position yt-dlp cannot be asked for', () => {
		expect(items(withSourceItems([entry({playlistIndex: 0, videoId: 'a'}), entry({playlistIndex: 1, videoId: 'b'})]))).toEqual([undefined, {index: 1, id: 'b'}])
	})
})
