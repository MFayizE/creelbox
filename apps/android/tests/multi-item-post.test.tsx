import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {PlaylistProbeResult, QueueItem} from '@shared/types.js'

// The native engine, faked at the plugin boundary, so the bridge's own queue runs.
const engine = vi.hoisted(() => ({startDownload: vi.fn(), cancelJob: vi.fn(), probe: vi.fn()}))

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
		getNetworkInfo: vi.fn().mockResolvedValue({connected: true, metered: false}),
		requestNotificationPermission: vi.fn().mockResolvedValue({granted: true}),
		warmUp: vi.fn().mockResolvedValue({ok: true, ytDlpVersion: '2026.12.12', pythonVersion: '3.11', overlayActive: false, downloadsDir: ''}),
		readClipboard: vi.fn().mockResolvedValue({text: ''})
	})
}))
vi.mock('@capacitor/network', () => ({Network: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import {SOURCE_ITEM_MISSING_MESSAGE} from '@shared/sourceItem.js'
import {AndroidApp} from '../src/AndroidApp.js'
import {parseNativeProbeJson} from '../src/bridge/androidEnginePlugin.js'
import {dispatchIncomingAndroidUrl, installAndroidBridge} from '../src/bridge/installAndroidBridge.js'

const QUEUE_KEY = 'creelbox:android:queue:v1'
const POST = 'https://www.instagram.com/p/post/'
const ITEMS = [1, 2, 3].map(index => ({index, id: `media-${index}`}))
const nativeEntry = (index: number, extra: Record<string, unknown> = {}): Record<string, unknown> => ({id: `media-${index}`, url: POST, title: `Video ${index}`, thumbnail: `https://cdn.test/${index}.jpg`, duration: 10, playlistIndex: index, videoId: `media-${index}`, uploader: null, ...extra})
const NATIVE_POST = {extractor: 'Instagram', extractorKey: 'Instagram', webpageUrl: POST, isMultiVideo: false, playlistId: 'post', playlistTitle: 'Post by someone', entries: [1, 2, 3].map(index => nativeEntry(index))}
const MULTI_ITEM = {ok: false, code: 'multi_item', message: 'This link has several videos', ...NATIVE_POST}
const SAVED = {ok: true, savedPath: 'Downloads/Creelbox/a.mp4', filename: 'a.mp4'}

function probedPost(entries: unknown[] = NATIVE_POST.entries): PlaylistProbeResult {
	const parsed = parseNativeProbeJson(JSON.stringify({ok: true, kind: 'playlist', ...NATIVE_POST, entries}), POST)
	if (!parsed.ok || parsed.data.kind !== 'playlist') throw new Error('expected a playlist')
	return parsed.data
}

function row(id: string, extra: Partial<QueueItem> = {}): QueueItem {
	return {
		id,
		url: POST,
		title: id,
		thumbnail: '',
		outputDir: 'Movies',
		formatLabel: 'Data saver',
		status: 'pending',
		lane: 'priority',
		progressPercent: 0,
		progressDetail: null,
		lastStatus: null,
		error: null,
		addedAt: '2026-12-01T00:00:00.000Z',
		finishedAt: null,
		writeM3u: false,
		retryCount: 0,
		artifacts: [],
		job: {
			kind: 'ranged-format',
			extractor: 'generic',
			extractorKey: 'Generic',
			intent: {kind: 'video-audio', goal: 'best-picture', tier: '480', fileType: 'auto', audio: {native: {kind: 'default'}}},
			filenameTemplate: '%(title)s [%(id)s].%(ext)s',
			sponsorBlock: {mode: 'off'},
			embed: {chapters: false, metadata: false, thumbnail: false, description: false, thumbnailSidecar: false}
		},
		...extra
	}
}

async function queued(): Promise<QueueItem[]> {
	const res = await window.appApi.queue.cmd.getSnapshot()
	if (!res.ok) throw new Error('no snapshot')
	return res.data.items
}

// Each download waits until the test answers it.
function heldDownloads(): Array<(result: unknown) => void> {
	const answers: Array<(result: unknown) => void> = []
	engine.startDownload.mockImplementation(() => new Promise(resolve => answers.push(resolve)))
	return answers
}

beforeEach(() => {
	localStorage.clear()
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	delete (window as {appApi?: unknown}).appApi
	engine.startDownload.mockReset().mockResolvedValue(SAVED)
	engine.cancelJob.mockReset().mockResolvedValue(undefined)
})

// A bridge outlives its test, and a row still waiting there would start in the next one, on that test's engine.
afterEach(async () => {
	cleanup()
	const bridge = (window as {appApi?: typeof window.appApi}).appApi
	if (bridge) for (const {id} of await queued()) await bridge.queue.cmd.remove({itemId: id})
})

describe('probing a post', () => {
	it('names each item of a post, by its place in the whole post', () => {
		expect(probedPost().entries.map(entry => entry.sourceItem)).toEqual(ITEMS)
		expect(probedPost([nativeEntry(2), nativeEntry(5)]).entries.map(entry => entry.sourceItem?.index)).toEqual([2, 5])
	})

	it('names nothing in a YouTube playlist, or in a mix that repeats a video', () => {
		const video = (id: string, playlistIndex: number): Record<string, unknown> => nativeEntry(playlistIndex, {id, videoId: id, url: `https://www.youtube.com/watch?v=${id}`})
		const {entries} = probedPost([video('aaaaaaaaaaa', 1), video('bbbbbbbbbbb', 2), video('aaaaaaaaaaa', 3)])
		expect(entries).toHaveLength(3)
		expect(entries.every(entry => !('sourceItem' in entry))).toBe(true)
	})
})

describe('every way in keeps which item a row is', () => {
	const addedRows = async (act: () => Promise<void>): Promise<QueueItem[]> => {
		heldDownloads()
		installAndroidBridge()
		vi.spyOn(window.appApi.downloads, 'probe').mockResolvedValue({ok: true, data: probedPost()})
		render(<AndroidApp />)
		await act()
		await waitFor(async () => expect(await queued()).toHaveLength(3))
		return queued()
	}
	const type = async (url: string): Promise<void> => {
		fireEvent.change(await screen.findByLabelText(/Video or playlist links/i), {target: {value: url}})
	}

	it('the Interactive picker', async () => {
		const rows = await addedRows(async () => {
			await type(POST)
			fireEvent.click(screen.getByRole('button', {name: /Interactive/i}))
			await screen.findByText('Video 2')
			fireEvent.click(screen.getByRole('button', {name: /Format \(3\)/i}))
			fireEvent.click(screen.getByRole('button', {name: /^Review$/i}))
			fireEvent.click(screen.getByRole('button', {name: /Queue 3 Videos/i}))
		})
		expect(rows.map(item => item.sourceItem)).toEqual(ITEMS)
	})

	it('a playlist link pulled whole', async () => {
		const rows = await addedRows(async () => {
			await type('https://www.youtube.com/playlist?list=PL12345')
			fireEvent.click(screen.getByRole('button', {name: /Quick Pull/i}))
		})
		expect(rows.map(item => item.sourceItem)).toEqual(ITEMS)
	})

	it('the share sheet', async () => {
		const rows = await addedRows(async () => {
			await waitFor(() => screen.getByLabelText(/Video or playlist links/i))
			dispatchIncomingAndroidUrl({url: 'https://soundcloud.com/artist/sets/album', source: 'share'} as Parameters<typeof dispatchIncomingAndroidUrl>[0])
			fireEvent.click(await screen.findByRole('button', {name: /Pull all 3/i}))
		})
		expect(rows.map(item => item.sourceItem)).toEqual(ITEMS)
	})
})

describe('downloading one item', () => {
	it('queues every item, and asks the engine for each alone', async () => {
		installAndroidBridge()
		const res = await window.appApi.queue.cmd.add(ITEMS.map(sourceItem => row(sourceItem.id, {sourceItem})))
		expect(res.ok && res.data.ids).toHaveLength(3)
		await waitFor(() => expect(engine.startDownload).toHaveBeenCalledTimes(3))
		const asked = engine.startDownload.mock.calls as Array<[{itemIndex?: number; itemId?: string}]>
		expect(asked.map(([options]) => ({index: options.itemIndex, id: options.itemId}))).toEqual(ITEMS)
	})

	it('asks for no item when the row is an ordinary video', async () => {
		installAndroidBridge()
		await window.appApi.queue.cmd.add([row('plain')])
		await waitFor(() => expect(engine.startDownload).toHaveBeenCalledTimes(1))
		const [options] = engine.startDownload.mock.calls[0] as [Record<string, unknown>]
		expect('itemIndex' in options || 'itemId' in options).toBe(false)
	})

	it('says so when the post no longer has the item', async () => {
		engine.startDownload.mockResolvedValue({ok: false, code: 'item_changed', message: 'engine text'})
		installAndroidBridge()
		await window.appApi.queue.cmd.add([row('gone', {sourceItem: ITEMS[1]})])
		await waitFor(async () => expect((await queued())[0]).toMatchObject({status: 'error', error: {kind: 'unknown', raw: SOURCE_ITEM_MISSING_MESSAGE, sourceItemMissing: true}}))
		render(<AndroidApp />)
		fireEvent.click(screen.getByRole('button', {name: /Downloads/i}))
		fireEvent.click(await screen.findByRole('button', {name: /Open details for gone/i}))
		expect(await screen.findByText(SOURCE_ITEM_MISSING_MESSAGE)).toBeTruthy()
	})
})

describe('pulling a post without choosing', () => {
	it('puts one row per item in its place, with its settings, and starts the first', async () => {
		const answers = heldDownloads()
		installAndroidBridge()
		const added = vi.fn()
		window.appApi.queue.events.onAdded(added)
		const post = row('post')
		await window.appApi.queue.cmd.add([post, row('after', {url: 'https://site.test/after'})])
		await waitFor(() => expect(answers).toHaveLength(1))
		answers[0]?.(MULTI_ITEM)
		await waitFor(() => expect(answers).toHaveLength(2))

		const rows = await queued()
		expect(rows.map(item => item.title)).toEqual(['Video 1', 'Video 2', 'Video 3', 'after'])
		expect(rows.map(item => item.status)).toEqual(['running', 'pending', 'pending', 'pending'])
		const items = rows.slice(0, 3)
		expect(items.map(item => item.sourceItem)).toEqual(ITEMS)
		expect(items[0]?.id).toBe('post')
		expect(new Set(items.map(item => item.id)).size).toBe(3)
		for (const item of items) expect(item).toMatchObject({url: POST, job: post.job, outputDir: 'Movies', formatLabel: 'Data saver', lane: 'priority', error: null})
		expect(engine.startDownload.mock.calls[1]?.[0]).toMatchObject({jobId: 'post', itemIndex: 1, itemId: 'media-1', maxHeight: 480})
		expect((added.mock.calls.at(-1)?.[0] as {items: QueueItem[]}).items.map(item => item.title)).toEqual(['Video 1', 'Video 2', 'Video 3'])
		const storedRaw: unknown = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]')
		const storedItems = (Array.isArray(storedRaw) ? storedRaw : ((storedRaw as {items?: unknown[]}).items ?? [])) as QueueItem[]
		expect(storedItems.map(item => item.sourceItem?.id)).toEqual(['media-1', 'media-2', 'media-3', undefined])
	})

	it('leaves out the items that are already live', async () => {
		const answers = heldDownloads()
		installAndroidBridge()
		await window.appApi.queue.cmd.add([row('post'), row('live', {sourceItem: ITEMS[1]})])
		await waitFor(() => expect(answers).toHaveLength(1))
		answers[0]?.(MULTI_ITEM)
		await waitFor(() => expect(answers).toHaveLength(2))
		expect((await queued()).map(item => [item.id === 'post' || item.id === 'live' ? item.id : 'new', item.sourceItem?.index])).toEqual([
			['post', 1],
			['new', 3],
			['live', 2]
		])
	})

	it('gives its id to the second item when the first is already live', async () => {
		const answers = heldDownloads()
		installAndroidBridge()
		await window.appApi.queue.cmd.add([row('post'), row('live', {sourceItem: ITEMS[0]})])
		await waitFor(() => expect(answers).toHaveLength(1))
		answers[0]?.(MULTI_ITEM)
		await waitFor(() => expect(answers).toHaveLength(2))
		expect((await queued()).map(item => [item.id, item.title, item.sourceItem?.index])).toEqual([
			['post', 'Video 2', 2],
			['post-3', 'Video 3', 3],
			['live', 'live', 1]
		])
		expect(engine.startDownload.mock.calls[1]?.[0]).toMatchObject({jobId: 'post', itemIndex: 2, itemId: 'media-2'})
	})

	it('carries nothing over from an earlier run of the row', async () => {
		const answers = heldDownloads()
		installAndroidBridge()
		const at = '2026-12-01T00:00:00.000Z'
		await window.appApi.queue.cmd.add([row('post', {status: 'done', finishedAt: at, artifacts: [{id: 'old', kind: 'media', path: 'old.mp4', fileName: 'old.mp4', discoveredAt: at}]})])
		await window.appApi.queue.cmd.retry({itemId: 'post'})
		await waitFor(() => expect(answers).toHaveLength(1))
		answers[0]?.(MULTI_ITEM)
		await waitFor(() => expect(answers).toHaveLength(2))
		expect((await queued()).map(item => [item.finishedAt, item.artifacts])).toEqual([
			[null, []],
			[null, []],
			[null, []]
		])
	})

	it.each([
		{name: 'first in the list', before: []},
		{name: 'below another row', before: ['before']}
	])('shows the items where the post was, $name', async ({before}) => {
		const errors = vi.spyOn(console, 'error')
		const answers = heldDownloads()
		installAndroidBridge()
		await window.appApi.queue.cmd.add([...before.map(id => row(id, {status: 'done', url: 'https://site.test/before'})), row('post'), row('after', {url: 'https://site.test/after'})])
		await waitFor(() => expect(answers).toHaveLength(1))
		render(<AndroidApp />)
		fireEvent.click(screen.getByRole('button', {name: /Downloads/i}))
		const shown = (): string[] => screen.queryAllByRole('button', {name: /^Open details for/}).map(button => (button.getAttribute('aria-label') ?? '').replace('Open details for ', ''))
		await waitFor(() => expect(shown()).toEqual([...before, 'post', 'after']))
		fireEvent.click(screen.getByRole('button', {name: 'Open details for post'}))
		answers[0]?.(MULTI_ITEM)
		await waitFor(() => expect(shown()).toContain('Video 3'))
		expect(shown()).toEqual([...before, 'Video 1', 'Video 2', 'Video 3', 'after'])
		// The open details follow the row's id to the first item.
		expect(screen.getByRole('dialog', {name: 'Video 1'})).toBeTruthy()
		expect(errors.mock.calls.filter(([message]) => String(message).includes('same key'))).toEqual([])
	})

	it('goes away when every item is already live, and the queue moves on', async () => {
		const answers = heldDownloads()
		installAndroidBridge()
		const removed = vi.fn()
		window.appApi.queue.events.onRemoved(removed)
		await window.appApi.queue.cmd.add([row('post'), ...ITEMS.map(sourceItem => row(sourceItem.id, {sourceItem}))])
		await waitFor(() => expect(answers).toHaveLength(1))
		answers[0]?.(MULTI_ITEM)
		await waitFor(() => expect(answers).toHaveLength(2))
		expect((await queued()).map(item => item.id)).toEqual(['media-1', 'media-2', 'media-3'])
		expect(removed).toHaveBeenCalledWith({itemId: 'post'})
		expect(engine.startDownload.mock.calls[1]?.[0]).toMatchObject({jobId: 'media-1'})
	})

	it.each(['cancel', 'pause', 'remove'] as const)('adds nothing after a %s while the post was read', async command => {
		const answers = heldDownloads()
		installAndroidBridge()
		await window.appApi.queue.cmd.add([row('post'), row('next', {url: 'https://site.test/next'})])
		await waitFor(() => expect(answers).toHaveLength(1))
		await window.appApi.queue.cmd[command]({itemId: 'post'})
		answers[0]?.(MULTI_ITEM)
		await waitFor(() => expect(answers).toHaveLength(2))
		expect((await queued()).map(item => [item.id, item.status])).toEqual([...(command === 'remove' ? [] : [['post', command === 'cancel' ? 'cancelled' : 'paused-active']]), ['next', 'running']])
	})

	it('fails, rather than asking again for ever, when the answer names no items', async () => {
		engine.startDownload.mockResolvedValue({...MULTI_ITEM, entries: [nativeEntry(1)]})
		installAndroidBridge()
		await window.appApi.queue.cmd.add([row('post')])
		await waitFor(async () => expect((await queued()).map(item => [item.id, item.status])).toEqual([['post', 'error']]))
		expect(engine.startDownload).toHaveBeenCalledTimes(1)
	})
})

describe('the queue saved on the phone', () => {
	it('keeps a valid item, and drops only the field when it is not one', async () => {
		const saved = [row('good', {status: 'done', sourceItem: ITEMS[0]}), ...[{index: 0}, {index: 2, id: 'a\nb'}, null, 'x'].map((sourceItem, i) => ({...row(`bad-${i}`, {status: 'done'}), sourceItem})), row('plain', {status: 'done'})]
		localStorage.setItem(QUEUE_KEY, JSON.stringify(saved))
		installAndroidBridge()
		const rows = await queued()
		expect(rows.map(item => item.id)).toEqual(['good', 'bad-0', 'bad-1', 'bad-2', 'bad-3', 'plain'])
		expect(rows[0]?.sourceItem).toEqual(ITEMS[0])
		expect(rows.slice(1).every(item => !('sourceItem' in item))).toBe(true)
		expect(rows[1]).toEqual(row('bad-0', {status: 'done'}))
	})
})

describe('IMP-029 / M-015 — shared link rules and collection refusal on Android', () => {
	it('treats YouTube channels, playlists, searches, and browse containers identically to desktop', async () => {
		const {isPurePlaylistUrl, isMixedVideoAndPlaylistUrl, isLikelyPlaylistUrl} = await import('../src/ui/playlistUtils.js')
		for (const url of ['https://www.youtube.com/@creator', 'https://www.youtube.com/channel/UCabcdefghijklmnopqrstuv', 'https://www.youtube.com/playlist?list=PLabc', 'https://www.youtube.com/results?search_query=music', 'https://music.youtube.com/browse/MPREb_123']) {
			expect(isPurePlaylistUrl(url), url).toBe(true)
			expect(isLikelyPlaylistUrl(url), url).toBe(true)
			expect(isMixedVideoAndPlaylistUrl(url), url).toBe(false)
		}
		expect(isMixedVideoAndPlaylistUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PLabc')).toBe(true)
		expect(isPurePlaylistUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(false)
	})

	it('refuses a bare YouTube channel link in queue.cmd.add', async () => {
		installAndroidBridge()
		const res = await window.appApi.queue.cmd.add([row('chan', {url: 'https://www.youtube.com/@creator'})])
		expect(res.ok).toBe(false)
		if (!res.ok) expect(res.error.code).toBe('validation')
		expect(await queued()).toEqual([])
	})
})
