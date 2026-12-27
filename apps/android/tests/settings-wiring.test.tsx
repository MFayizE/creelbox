import {cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

// The native engine, faked at the plugin boundary, so the bridge's own queue runs.
const engine = vi.hoisted(() => ({startDownload: vi.fn(), cancelJob: vi.fn(), probe: vi.fn(), hasCookieFile: vi.fn(), deleteCookieFile: vi.fn(), warmUp: vi.fn(), getTempCacheStats: vi.fn(), clearTempCache: vi.fn()}))

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
		getNetworkInfo: vi.fn().mockResolvedValue({connected: true, metered: false}),
		requestNotificationPermission: vi.fn().mockResolvedValue({granted: true}),
		getDeviceAbi: vi.fn().mockResolvedValue({abi: 'arm64-v8a'}),
		readClipboard: vi.fn().mockResolvedValue({text: ''})
	})
}))
vi.mock('@capacitor/network', () => ({Network: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import type {ProbeResult, QueueItem} from '@shared/types.js'
import {AndroidApp} from '../src/AndroidApp.js'
import {parseNativeProbeJson} from '../src/bridge/androidEnginePlugin.js'
import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'

const VIDEO = 'https://vimeo.com/1'
const POST = 'https://www.instagram.com/p/post/'
const PREFS = 'creelbox:android:prefs:v1'
const WIFI_ONLY = 'creelbox:android:wifi-only:v1'

type Asked = {jobId: string; url: string; subfolder?: string}
const asked = (): Asked[] => engine.startDownload.mock.calls.map(([options]) => options as Asked)
const button = (name: string | RegExp): HTMLElement => screen.getByRole('button', {name})
const click = (name: string | RegExp): boolean => fireEvent.click(button(name))

function open(): void {
	installAndroidBridge()
	render(<AndroidApp />)
}

async function queued(): Promise<readonly QueueItem[]> {
	const res = await window.appApi.queue.cmd.getSnapshot()
	if (!res.ok) throw new Error('no snapshot')
	return res.data.items
}

async function type(url: string): Promise<void> {
	fireEvent.change(await screen.findByLabelText(/Video or playlist links/i), {target: {value: url}})
}

async function pull(url: string): Promise<void> {
	await type(url)
	click(/Quick Pull/i)
}

function probed(json: object): ProbeResult {
	const result = parseNativeProbeJson(JSON.stringify(json), VIDEO)
	if (!result.ok) throw new Error('expected a link that can be read')
	return result.data
}

/** Opens Interactive for one video, at its choice of format. */
async function interactive(): Promise<void> {
	vi.spyOn(window.appApi.downloads, 'probe').mockResolvedValue({ok: true, data: probed({ok: true, kind: 'video', extractor: 'vimeo', extractorKey: 'Vimeo', webpageUrl: VIDEO, videoId: '1', title: 'A film', thumbnail: '', formats: []})})
	await type(VIDEO)
	click(/^Interactive$/i)
	await screen.findByText('A film')
}

async function openSettings(section: string | RegExp): Promise<void> {
	click('Open Settings')
	fireEvent.click(await screen.findByText(section))
}

beforeEach(() => {
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe(): void {}
			disconnect(): void {}
		}
	)
	localStorage.clear()
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	delete (window as {appApi?: unknown}).appApi
	engine.startDownload.mockReset().mockResolvedValue({ok: true, savedPath: 'Download/Creelbox/a.mp4', filename: 'a.mp4'})
	engine.hasCookieFile.mockReset().mockResolvedValue({exists: true})
	engine.deleteCookieFile.mockReset().mockResolvedValue({ok: true})
	engine.warmUp.mockReset().mockResolvedValue({ok: true, ytDlpVersion: '2026.12.12', pythonVersion: '3.11', overlayActive: false, downloadsDir: ''})
	engine.getTempCacheStats.mockReset().mockResolvedValue({bytes: 0, mb: 0})
	engine.clearTempCache.mockReset().mockResolvedValue({ok: true})
})

afterEach(() => {
	cleanup()
	vi.restoreAllMocks()
	vi.unstubAllGlobals()
})

describe('the folder of a profile', () => {
	it('is where Quick Pull saves, and what the app shows', async () => {
		open()
		expect(await screen.findByText('Save to: Downloads/Creelbox/Full HD 1080p')).toBeTruthy()
		await pull(VIDEO)
		await waitFor(() => expect(asked().map(run => run.subfolder)).toEqual(['Full HD 1080p']))
		await waitFor(async () => expect((await queued())[0]).toMatchObject({status: 'done', outputDir: 'Downloads/Creelbox/Full HD 1080p'}))
	})

	it('follows a new name', async () => {
		open()
		click(/^Profiles$/i)
		fireEvent.click(screen.getAllByRole('button', {name: 'Edit'})[0])
		fireEvent.change(await screen.findByLabelText('Profile name'), {target: {value: 'For the train'}})
		expect(screen.getByText('Downloads/Creelbox/For the train')).toBeTruthy()
		click('Save Profile')
		click(/^Pull$/i)
		await pull(VIDEO)
		await waitFor(() => expect(asked().map(run => run.subfolder)).toEqual(['For the train']))
	})

	it('is the same for every item of a post', async () => {
		const entry = (index: number): object => ({id: `media-${index}`, url: POST, title: `Video ${index}`, thumbnail: '', duration: 10, playlistIndex: index, videoId: `media-${index}`, uploader: null})
		engine.startDownload.mockResolvedValueOnce({ok: false, code: 'multi_item', message: '', extractor: 'Instagram', extractorKey: 'Instagram', webpageUrl: POST, playlistId: 'post', playlistTitle: 'Post', entries: [entry(1), entry(2)]})
		open()
		await pull(POST)
		await waitFor(() => expect(asked().map(run => run.subfolder)).toEqual(['Full HD 1080p', 'Full HD 1080p', 'Full HD 1080p']))
	})

	it('is not used for a choice of its own in Interactive, which shows the save folder', async () => {
		open()
		await interactive()
		click(/^Review$/i)
		expect(screen.getByText('Downloads/Creelbox')).toBeTruthy()
		click('Queue Download')
		await waitFor(() => expect(asked().map(run => run.subfolder)).toEqual(['']))
		expect((await queued())[0].outputDir).toBe('Downloads/Creelbox')
	})

	it('is not given to a row from before', async () => {
		open()
		await pull(VIDEO)
		await waitFor(async () => expect((await queued())[0]?.status).toBe('done'))
		const old = Object.fromEntries(Object.entries((await queued())[0]).filter(([key]) => key !== 'subfolder'))
		cleanup()
		engine.startDownload.mockClear()
		localStorage.setItem('creelbox:android:queue:v1', JSON.stringify([{...old, status: 'pending', outputDir: 'Downloads/Creelbox'}]))
		delete (window as {appApi?: unknown}).appApi
		open()
		await waitFor(() => expect(asked().map(run => run.subfolder)).toEqual(['']))
	})
})

describe('the codec', () => {
	it('of a queued row is the one chosen in Interactive, not the one of the profile', async () => {
		open()
		await interactive()
		fireEvent.click(within(screen.getByRole('group', {name: 'Codec'})).getByRole('button', {name: /Best quality/i}))
		click('Up to 720p')
		click(/^Review$/i)
		click('Queue Download')
		await waitFor(async () => expect((await queued())[0]?.formatLabel).toBe('Up to 720p · AV1 · VP9'))
	})

	it('is not asked for when only the sound is wanted', async () => {
		open()
		await interactive()
		// The profile behind the sheet has the same name.
		fireEvent.click(screen.getAllByRole('button', {name: 'Audio only'}).at(-1)!)
		expect(screen.queryByText('Codec')).toBeNull()
		click(/^Review$/i)
		expect(screen.getByRole('dialog').textContent).not.toMatch(/H\.264|AV1/)
	})
})

describe('options that do nothing are not shown', () => {
	it('in Settings', async () => {
		open()
		await screen.findByText(/Save to:/)
		click('Open Settings')
		const rows = document.querySelectorAll<HTMLElement>('.cb-set-cat-row')
		expect(rows.length).toBeGreaterThan(3)
		for (let i = 0; i < rows.length; i += 1) {
			fireEvent.click(document.querySelectorAll<HTMLElement>('.cb-set-cat-row')[i])
			expect(screen.getByRole('region', {name: 'Settings'}).textContent).not.toMatch(/at once|Connections per|retry|Remove finished|template|pacing|items to scan|Audio preference|HDR/i)
			click('Back to Settings')
		}
		expect(screen.getByRole('region', {name: 'Settings'}).textContent).not.toMatch(/concurrent|pacing|scan|HDR|filename|desktop sync/i)
	})

	it('in a profile and in Interactive', async () => {
		localStorage.setItem('creelbox:android:profiles:v1', JSON.stringify([{id: 'old', name: 'Old', codec: 'MP4 · H.264', tier: '1080', res: 'Up to 1080p', opt: 'tv', sb: 'remove', subfolder: 'Old', icon: 'film'}]))
		open()
		await interactive()
		expect(screen.queryByText(/SponsorBlock/)).toBeNull()
		click(/^Review$/i)
		expect(screen.queryByText(/SponsorBlock/)).toBeNull()
		cleanup()
		open()
		fireEvent.click(await screen.findByRole('button', {name: /^Profiles$/i}))
		expect(screen.queryByText(/SponsorBlock/)).toBeNull()
		click('Edit')
		expect(screen.queryByText(/SponsorBlock/)).toBeNull()
	})
})

describe('mobile data', () => {
	it('is one switch, and the queue obeys it', async () => {
		open()
		await screen.findByText(/Save to:/)
		await openSettings(/Mobile Data$/)
		const wifiOnly = screen.getByRole('switch', {name: 'Download on Wi-Fi only'})
		expect(wifiOnly.getAttribute('aria-checked')).toBe('false')
		fireEvent.click(wifiOnly)
		expect(wifiOnly.getAttribute('aria-checked')).toBe('true')
		expect(localStorage.getItem(WIFI_ONLY)).toBe('true')
	})

	it.each([
		{policy: 'warn', key: 'false', on: 'false'},
		{policy: 'pause', key: 'true', on: 'true'}
	])('keeps what "$policy" did', async ({policy, key, on}) => {
		localStorage.setItem(PREFS, JSON.stringify({meteredPolicy: policy, concurrent: 4}))
		localStorage.setItem(WIFI_ONLY, key)
		open()
		await screen.findByText(/Save to:/)
		await openSettings(/Mobile Data$/)
		expect(screen.getByRole('switch', {name: 'Download on Wi-Fi only'}).getAttribute('aria-checked')).toBe(on)
	})
})

describe('the search engine', () => {
	const search = async (words: string): Promise<string | undefined> => {
		const navigate = vi.spyOn(window.appApi.explore, 'navigate')
		fireEvent.click(await screen.findByRole('button', {name: /^Explore$/i}))
		const address = await screen.findByLabelText('Explore address bar')
		fireEvent.focus(address)
		fireEvent.change(address, {target: {value: words}})
		// As the keyboard does it: a page may refuse what is no address.
		address.closest('form')?.requestSubmit()
		const call = navigate.mock.calls[0]?.[0]
		return call?.kind === 'address' ? call.url : undefined
	}

	it.each([
		['DuckDuckGo', 'https://duckduckgo.com/?q=two%20cats'],
		['Brave', 'https://search.brave.com/search?q=two%20cats'],
		['Google', 'https://www.google.com/search?q=two%20cats'],
		['YouTube', 'https://m.youtube.com/results?search_query=two%20cats'],
		['Gone', 'https://duckduckgo.com/?q=two%20cats']
	])('%s gets the words typed in Explore', async (searchEngine, url) => {
		localStorage.setItem(PREFS, JSON.stringify({searchEngine}))
		open()
		expect(await search('two cats')).toBe(url)
	})

	it('is not asked about an address', async () => {
		open()
		expect(await search('vimeo.com/1')).toBe('https://vimeo.com/1')
	})
})

it('a row with high priority is the next to start', async () => {
	const ends: Array<() => void> = []
	engine.startDownload.mockImplementation(() => new Promise(resolve => ends.push(() => resolve({ok: true, savedPath: 'a.mp4', filename: 'a.mp4'}))))
	open()
	await type([1, 2, 3].map(n => `https://vimeo.com/${n}`).join('\n'))
	click('Pull 3')
	await waitFor(() => expect(asked()).toHaveLength(1))
	const last = (await queued())[2]
	await window.appApi.queue.cmd.setLane({itemId: last.id, lane: 'priority'})
	ends[0]()
	await waitFor(() => expect(asked().map(run => run.url)).toEqual(['https://vimeo.com/1', 'https://vimeo.com/3']))
	ends[1]()
	await waitFor(() => expect(asked()).toHaveLength(3))
})

describe('a cookies file', () => {
	const PATH = '/data/user/0/com.creelbox.app/files/cookies/cookies.txt'
	const IMPORTED = 'A cookies file is imported'
	const shown = async (): Promise<void> => {
		localStorage.setItem('creelbox:android:settings:v1', JSON.stringify({common: {cookiesMode: 'file', cookiesPath: PATH}}))
		open()
		await screen.findByText(/Save to:/)
		await openSettings('Cookies & Sign-Ins')
	}

	it('that is there is shown', async () => {
		await shown()
		expect(await screen.findByText(IMPORTED)).toBeTruthy()
	})

	it('that did not come along to a new phone is not called active', async () => {
		engine.hasCookieFile.mockResolvedValue({exists: false})
		await shown()
		await waitFor(() => expect(engine.hasCookieFile).toHaveBeenCalledWith({path: PATH}))
		expect(await screen.findByText('No cookies file selected')).toBeTruthy()
	})

	const common = async (): Promise<unknown> => {
		const res = await window.appApi.settings.get()
		return res.ok ? res.data.common : null
	}

	it('is deleted from the phone by "Clear", and used no more', async () => {
		await shown()
		await screen.findByText(IMPORTED)
		click('Clear')
		click('Remove')
		expect(await screen.findByText('Cookies cleared')).toBeTruthy()
		expect(engine.deleteCookieFile.mock.calls).toEqual([[{path: PATH}]])
		expect(screen.getByText('No cookies file selected')).toBeTruthy()
		expect(await common()).toMatchObject({cookiesMode: 'off', cookiesPath: ''})
	})

	it.each([
		{name: 'is not deleted', answer: async () => ({ok: false})},
		{name: 'fails to answer', answer: async () => Promise.reject(new Error('plugin gone'))}
	])('is not called cleared when it $name, so that the user can try again', async ({answer}) => {
		engine.deleteCookieFile.mockImplementationOnce(answer)
		await shown()
		await screen.findByText(IMPORTED)
		click('Clear')
		click('Remove')
		expect(await screen.findByText('Could not delete the cookies file')).toBeTruthy()
		expect(screen.getByText(IMPORTED)).toBeTruthy()
		expect(await common()).toMatchObject({cookiesMode: 'file', cookiesPath: PATH})
		click('Clear')
		click('Remove')
		expect(await screen.findByText('No cookies file selected')).toBeTruthy()
	})
})

describe('unfinished files', () => {
	it('are removed only after a question, and what is left is counted again', async () => {
		engine.getTempCacheStats.mockResolvedValue({bytes: 0, mb: 48})
		open()
		await openSettings('Storage')
		await screen.findByText('48 MB')
		click('Clear')
		expect(engine.clearTempCache).not.toHaveBeenCalled()
		expect(screen.getByRole('alertdialog', {name: 'Clear unfinished files?'}).textContent).toContain('start again from the beginning')
		click('Keep')
		expect(engine.clearTempCache).not.toHaveBeenCalled()

		// A download that runs keeps its files.
		engine.getTempCacheStats.mockResolvedValue({bytes: 0, mb: 7})
		click('Clear')
		click('Clear files')
		expect(await screen.findByText('Unfinished files cleared')).toBeTruthy()
		expect(await screen.findByText('7 MB')).toBeTruthy()
		expect(engine.clearTempCache).toHaveBeenCalledTimes(1)
	})
})

describe('an engine that does not start', () => {
	it('is told, and Settings does not say "loading" for ever', async () => {
		engine.warmUp.mockRejectedValue(new Error('PyException: no module'))
		open()
		expect(await screen.findByText('The downloader did not start. Close Creelbox and open it again.')).toBeTruthy()
		click('Open Settings')
		expect(await screen.findByText(/yt-dlp not started/)).toBeTruthy()
	})
})
