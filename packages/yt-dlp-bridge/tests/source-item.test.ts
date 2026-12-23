import {describe, expect, it} from 'vite-plus/test'

import {planWorkflow, type CallerMediaWorkflowInput, type CallerSubtitlesWorkflowInput, type SourceItem, type SubtitleListingWorkflowInput} from '../src/index.js'

const URL = 'https://www.example.com/p/post/'
const FLAGS = ['--playlist-items', '--no-write-playlist-metafiles', '--break-match-filters']

const media: CallerMediaWorkflowInput = {kind: 'media', url: URL, output: {directory: '/out'}, selection: {formatSelector: 'best'}}
const mediaFromInfoJson: CallerMediaWorkflowInput = {...media, resume: {loadInfoJsonPath: '/cache/item.info.json'}}
const subtitles: CallerSubtitlesWorkflowInput = {kind: 'subtitles', url: URL, output: {directory: '/out'}, subtitles: {languages: ['en'], format: 'srt'}}
const subtitlesFromInfoJson: CallerSubtitlesWorkflowInput = {...subtitles, loadInfoJsonPath: '/cache/item.info.json'}
const listing: SubtitleListingWorkflowInput = {kind: 'subtitle-listing', url: URL}

const WORKFLOWS = [
	{name: 'media', input: media},
	{name: 'media from a saved info-json', input: mediaFromInfoJson},
	{name: 'subtitles', input: subtitles},
	{name: 'subtitles from a saved info-json', input: subtitlesFromInfoJson},
	{name: 'subtitle listing', input: listing}
]

function valueOf(args: readonly string[], flag: string): string | undefined {
	const index = args.indexOf(flag)
	return index === -1 ? undefined : args[index + 1]
}

function filterFor(id: string): string | undefined {
	return valueOf(planWorkflow({...media, sourceItem: {index: 1, id}}).args, '--break-match-filters')
}

describe.each(WORKFLOWS)('sourceItem — $name', ({input}) => {
	it('targets the item by position and checks its id', () => {
		const {args} = planWorkflow({...input, sourceItem: {index: 2, id: 'BQ0dTpOhuHT'}})

		expect(valueOf(args, '--playlist-items')).toBe('2')
		expect(args).toContain('--no-write-playlist-metafiles')
		expect(valueOf(args, '--break-match-filters')).toBe("id = 'BQ0dTpOhuHT'")
	})

	it('targets the item by position alone when the id is unknown', () => {
		const {args} = planWorkflow({...input, sourceItem: {index: 2}})

		expect(valueOf(args, '--playlist-items')).toBe('2')
		expect(args).toContain('--no-write-playlist-metafiles')
		expect(args).not.toContain('--break-match-filters')
	})

	it('only adds the item flags to the existing args', () => {
		const without = planWorkflow(input).args
		const withItem = planWorkflow({...input, sourceItem: {index: 2, id: 'abc'}}).args
		const start = withItem.indexOf('--playlist-items')

		for (const flag of FLAGS) expect(without).not.toContain(flag)
		expect(withItem.slice(start, start + 5)).toEqual(['--playlist-items', '2', '--no-write-playlist-metafiles', '--break-match-filters', "id = 'abc'"])
		expect(withItem.toSpliced(start, 5)).toEqual(without)
	})

	it.each([0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])('rejects index %s', index => {
		expect(() => planWorkflow({...input, sourceItem: {index}})).toThrow('sourceItem.index must be a whole number of 1 or more')
	})
})

// Expected values come from running yt-dlp 2026.12.12's own filter parser: each one
// accepts exactly that id. Unquoted, `&` splits the filter and outer spaces are lost.
describe('sourceItem — id filter', () => {
	it.each([
		['a&b', String.raw`id = 'a\&b'`],
		[String.raw`a\&b`, String.raw`id = 'a\\&b'`],
		[String.raw`a\b`, String.raw`id = 'a\b'`],
		["it's", String.raw`id = 'it\'s'`],
		[String.raw`a\'b`, String.raw`id = 'a\\'b'`],
		['a"b', `id = 'a"b'`],
		['x=y', "id = 'x=y'"],
		['a!b', "id = 'a!b'"],
		['a<b', "id = 'a<b'"],
		['a>b', "id = 'a>b'"],
		['a*b', "id = 'a*b'"],
		['a~b', "id = 'a~b'"],
		['a b', "id = 'a b'"],
		[' leading', "id = ' leading'"],
		['trailing ', "id = 'trailing '"],
		['?a', "id = '?a'"],
		['a&b&c', String.raw`id = 'a\&b\&c'`],
		['foo\\', "id = 'foo\\'"],
		['foo\\\\', "id = 'foo\\\\'"],
		['\\', "id = '\\'"],
		["a\\\\'b", "id = 'a\\\\\\'b'"],
		['a\\\\&b', "id = 'a\\\\\\&b'"],
		["foo\\'", "id = 'foo\\\\''"],
		["'", "id = '\\''"],
		['a\rb', "id = 'a\rb'"],
		['a|b', "id = 'a|b'"],
		['(a)', "id = '(a)'"],
		[`a"b'c`, `id = 'a"b\\'c'`],
		['😀', "id = '😀'"]
	])('matches exactly %j', (id, filter) => {
		expect(filterFor(id)).toBe(filter)
	})

	it.each([
		['', 'sourceItem.id must not be empty'],
		['a\nb', 'sourceItem.id must not contain a line feed'],
		['a\r\nb', 'sourceItem.id must not contain a line feed'],
		['a\0b', 'sourceItem.id must not contain a NUL character'],
		['a\uD800b', 'sourceItem.id must be valid Unicode'],
		['\uDC00', 'sourceItem.id must be valid Unicode']
	])('rejects %j, which cannot reach yt-dlp or be compared there', (id, message) => {
		expect(() => filterFor(id)).toThrow(message)
	})

	it.each([123, null, {}, ['a']])('rejects the non-string id %j from an unchecked caller', id => {
		expect(() => filterFor(id as unknown as string)).toThrow('sourceItem.id must be a string')
	})

	it('rejects a null item instead of targeting every entry', () => {
		expect(() => planWorkflow({...media, sourceItem: null as unknown as SourceItem})).toThrow('sourceItem must be an object')
	})

	it('survives redaction unchanged', () => {
		const sourceItem: SourceItem = {index: 2, id: 'a&b'}
		const plan = planWorkflow({...media, sourceItem})

		expect(plan.redactedArgs).toContain(String.raw`id = 'a\&b'`)
	})
})
