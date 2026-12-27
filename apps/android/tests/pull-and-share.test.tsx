import {cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {QueueItem} from '@shared/types.js'

const engine = vi.hoisted(() => ({warmUp: vi.fn(), pruneOrphanStaging: vi.fn(), probe: vi.fn(), cancelJob: vi.fn()}))

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
		getPendingResults: vi.fn().mockResolvedValue({activeRuns: [], results: []}),
		// No connection: what waits is held, and nothing starts.
		getNetworkInfo: vi.fn().mockResolvedValue({connected: false, metered: false}),
		readClipboard: vi.fn().mockResolvedValue({text: ''}),
		stopDownloadService: vi.fn().mockResolvedValue(undefined)
	})
}))
vi.mock('@capacitor/network', () => ({Network: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import {AndroidApp} from '../src/AndroidApp.js'
import {parseWaitingLinks} from '../src/bridge/insetsPlugin.js'
import {dispatchIncomingAndroidUrl, installAndroidBridge} from '../src/bridge/installAndroidBridge.js'

const PLAYLIST = 'https://www.youtube.com/playlist?list=PLtest123'
const link = (n: number): string => `https://site.test/video/${n}`
const input = (): HTMLTextAreaElement => screen.getByLabelText('Video or playlist links')
const paste = (text: string): void => void fireEvent.change(input(), {target: {value: text}})
const press = (name: string | RegExp): void => void fireEvent.click(screen.getByRole('button', {name}))
const shownRows = (): string[] => screen.queryAllByRole('button', {name: /^Open details for/}).map(button => button.getAttribute('aria-label')?.replace('Open details for ', '') ?? '')
const video = (n: number): string => JSON.stringify({ok: true, kind: 'video', extractor: 'generic', extractorKey: 'Generic', webpageUrl: link(n), id: `v${n}`, title: `Video ${n}`, thumbnail: '', duration: 60, formats: [], subtitles: {}, automaticCaptions: {}})
const playlist = JSON.stringify({
	ok: true,
	kind: 'playlist',
	extractor: 'youtube:tab',
	extractorKey: 'YoutubeTab',
	webpageUrl: PLAYLIST,
	playlistId: 'PLtest123',
	playlistTitle: 'A list',
	entries: [1, 2].map(n => ({id: `v${n}`, url: `https://www.youtube.com/watch?v=vid${n}aaaaaaa`, title: `Track ${n}`, thumbnail: '', duration: 60, playlistIndex: n, videoId: `vid${n}aaaaaaa`, uploader: null}))
})

function start(): void {
	installAndroidBridge()
	render(<AndroidApp />)
}

async function pullOneByOne(...numbers: number[]): Promise<void> {
	for (const n of numbers) {
		// A pull has the time of day it was made, to the millisecond.
		await new Promise(resolve => setTimeout(resolve, 2))
		press(/^Pull$/)
		paste(link(n))
		press('Quick Pull')
		await waitFor(() => expect(shownRows()).toContain(`site.test/video/${n}`))
	}
}

beforeEach(() => {
	localStorage.clear()
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	delete (window as {appApi?: unknown}).appApi
	engine.warmUp.mockReset().mockResolvedValue({ytDlpVersion: '2026.03.17', pythonVersion: '3.11'})
	engine.pruneOrphanStaging.mockReset().mockResolvedValue(undefined)
	engine.probe.mockReset()
	engine.cancelJob.mockReset().mockResolvedValue(undefined)
})
afterEach(cleanup)

describe('the download list', () => {
	const NEWEST_FIRST = [3, 2, 1].map(n => `site.test/video/${n}`)

	it('keeps its order, and the app does not start again, when another profile is chosen', async () => {
		start()
		await pullOneByOne(1, 2, 3)
		expect(shownRows()).toEqual(NEWEST_FIRST)

		press(/^Pull$/)
		press('Balanced 720p')
		press(/^Downloads/)
		await new Promise(resolve => setTimeout(resolve, 20))
		expect(shownRows()).toEqual(NEWEST_FIRST)
		expect(engine.warmUp).toHaveBeenCalledTimes(1)
		expect(engine.pruneOrphanStaging).toHaveBeenCalledTimes(1)
	})

	it('has the same order after the app starts again', async () => {
		start()
		await pullOneByOne(1, 2, 3)
		cleanup()
		start()
		press(/^Downloads/)
		await waitFor(() => expect(shownRows()).toEqual(NEWEST_FIRST))
	})

	it('keeps the videos of a playlist in their own order', async () => {
		engine.probe.mockResolvedValue({json: playlist})
		start()
		await pullOneByOne(1)
		press(/^Pull$/)
		paste(PLAYLIST)
		press('Quick Pull')
		const expected = ['Track 1', 'Track 2', 'site.test/video/1']
		await waitFor(() => expect(shownRows()).toEqual(expected))
		cleanup()
		start()
		press(/^Downloads/)
		await waitFor(() => expect(shownRows()).toEqual(expected))
	})
})

describe('links shared from other apps', () => {
	const share = (n: number): void => dispatchIncomingAndroidUrl({url: link(n), source: 'share'})
	const sheet = (): HTMLElement => screen.getByRole('dialog', {name: /^Shared to Creelbox/})

	it('wait for each other, and each is asked about', async () => {
		start()
		share(1)
		share(2)
		share(1)
		await waitFor(() => expect(within(sheet()).getByText(link(1))).toBeTruthy())
		expect(within(sheet()).getByText('1 more link is waiting')).toBeTruthy()

		fireEvent.click(within(sheet()).getByRole('button', {name: /^Pull \(/}))
		await waitFor(() => expect(within(sheet()).getByText(link(2))).toBeTruthy())
		expect(within(sheet()).queryByText(/waiting/)).toBeNull()

		fireEvent.click(within(sheet()).getByRole('button', {name: 'Close'}))
		await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
		press(/^Downloads/)
		expect(shownRows()).toEqual(['site.test/video/1'])
	})

	it('wait until a choice of format is made', async () => {
		engine.probe.mockResolvedValue({json: video(1)})
		start()
		share(1)
		share(2)
		await waitFor(() => expect(sheet()).toBeTruthy())
		fireEvent.click(within(sheet()).getByRole('button', {name: 'Customize'}))
		await screen.findByRole('dialog', {name: 'Interactive Download'})
		expect(screen.getAllByRole('dialog')).toHaveLength(1)
		press('Close')
		await waitFor(() => expect(within(sheet()).getByText(link(2))).toBeTruthy())
	})

	it('are all read when they came before the page', () => {
		expect(parseWaitingLinks({links: [{url: link(1), source: 'share'}, {url: 3}, null, {url: 'creelbox://open', source: 'deeplink'}]})).toEqual([
			{url: link(1), source: 'share'},
			{url: 'creelbox://open', source: 'deeplink'}
		])
		for (const raw of [undefined, null, {}, {links: 'x'}]) expect(parseWaitingLinks(raw)).toEqual([])
	})
})

describe('Interactive', () => {
	it('leaves the other pasted links in the field', async () => {
		engine.probe.mockResolvedValue({json: video(1)})
		start()
		paste([1, 2, 3].map(link).join('\n'))
		press('Interactive')
		await screen.findByText('Video 1')
		press('Review')
		press('Queue Download')
		await waitFor(() => expect(shownRows()).toEqual(['Video 1']))
		press(/^Pull$/)
		expect(input().value).toBe([2, 3].map(link).join('\n'))
	})

	it('says that a stream which still runs cannot be saved yet', async () => {
		engine.probe.mockResolvedValue({json: JSON.stringify({...(JSON.parse(video(1)) as object), isLive: true})})
		start()
		paste(link(1))
		press('Interactive')
		expect(await screen.findByText('This stream is still running')).toBeTruthy()
	})
})

describe('Quick Pull on a playlist', () => {
	it('shows that it is working, takes one press only, and can be stopped', async () => {
		let answer: (value: {json: string}) => void = () => undefined
		engine.probe.mockImplementation(() => new Promise(resolve => (answer = resolve)))
		start()
		paste(PLAYLIST)
		press('Quick Pull')
		expect(await screen.findByText('Reading the playlist…')).toBeTruthy()
		expect(screen.queryByRole('button', {name: 'Quick Pull'})).toBeNull()
		fireEvent.keyDown(input(), {key: 'Enter'})
		expect(engine.probe).toHaveBeenCalledTimes(1)

		press('Stop')
		expect(engine.cancelJob).toHaveBeenCalledWith({jobId: (engine.probe.mock.calls[0] as [{jobId: string}])[0].jobId})
		answer({json: playlist})
		expect(await screen.findByRole('button', {name: 'Quick Pull'})).toBeTruthy()
		await new Promise(resolve => setTimeout(resolve, 20))
		expect(input().value).toBe(PLAYLIST)
		expect((JSON.parse(localStorage.getItem('creelbox:android:queue:v1') ?? '{"items":[]}') as {items: QueueItem[]}).items).toEqual([])
	})
})

describe('what a pull says', () => {
	const twice = `${link(1)}\n${link(2)}`

	it('counts only what is new in the list', async () => {
		start()
		await pullOneByOne(1)
		press(/^Pull$/)
		paste(twice)
		press('Pull 2')
		expect(await screen.findByText('Queued 1 download · 1 is already in the list')).toBeTruthy()
		expect(shownRows()).toHaveLength(2)
	})

	it('about a link that is in the list already is not an error text with an address', async () => {
		start()
		await pullOneByOne(1)
		press(/^Pull$/)
		paste(link(1))
		press('Quick Pull')
		expect(await screen.findByText('This link is already in the list')).toBeTruthy()
	})

	it('names the format that Interactive chose, not the profile', async () => {
		engine.probe.mockResolvedValue({json: video(1)})
		start()
		paste(link(1))
		press('Interactive')
		await screen.findByText('Video 1')
		fireEvent.click(within(screen.getByRole('group', {name: 'Resolution'})).getByRole('button', {name: 'Audio only'}))
		press('Review')
		press('Queue Download')
		expect(await screen.findByText('Pulling: Audio only')).toBeTruthy()
	})

	it('stays on the screen when nothing could be queued', async () => {
		start()
		vi.spyOn(window.appApi.queue.cmd, 'add').mockResolvedValue({ok: false, error: {code: 'unknown', message: 'The list could not be changed'}})
		paste(link(1))
		press('Quick Pull')
		await screen.findByText('The list could not be changed')
		expect(screen.getByRole('button', {name: 'Dismiss'})).toBeTruthy()
		expect(input().value).toBe(link(1))
	})
})

describe('the link field', () => {
	it('starts a new line with Enter in Batch, and the download without it', () => {
		start()
		paste(link(1))
		press('Batch')
		expect(input().getAttribute('enterkeyhint')).toBe('enter')
		// Not prevented: the field writes the new line itself.
		expect(fireEvent.keyDown(input(), {key: 'Enter'})).toBe(true)
		press('Batch')
		expect(input().getAttribute('enterkeyhint')).toBe('go')
		expect(fireEvent.keyDown(input(), {key: 'Enter'})).toBe(false)
	})
})
