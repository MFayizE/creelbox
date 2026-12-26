import {cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {LocalizedError, ProbeError, QueueItem} from '@shared/types.js'

// The native engine, faked at the plugin boundary, so the bridge's own code runs.
const engine = vi.hoisted(() => ({startDownload: vi.fn(), cancelJob: vi.fn(), probe: vi.fn()}))

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
		getNetworkInfo: vi.fn().mockResolvedValue({connected: true, metered: false}),
		requestNotificationPermission: vi.fn().mockResolvedValue({granted: true}),
		warmUp: vi.fn().mockResolvedValue({ok: true, ytDlpVersion: '2026.12.12', pythonVersion: '3.11', overlayActive: false, downloadsDir: ''}),
		getPendingResults: vi.fn().mockResolvedValue({activeRuns: [], results: []}),
		ackResult: vi.fn().mockResolvedValue(undefined),
		stopDownloadService: vi.fn().mockResolvedValue(undefined),
		getTempCacheStats: vi.fn().mockResolvedValue({bytes: 0, mb: 0}),
		getDeviceAbi: vi.fn().mockResolvedValue({abi: 'arm64-v8a'}),
		readClipboard: vi.fn().mockResolvedValue({text: ''})
	})
}))
vi.mock('@capacitor/network', () => ({Network: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import {SOURCE_ITEM_MISSING_MESSAGE} from '@shared/sourceItem.js'
import {AndroidApp} from '../src/AndroidApp.js'
import {dispatchIncomingAndroidUrl, installAndroidBridge} from '../src/bridge/installAndroidBridge.js'

const QUEUE_KEY = 'creelbox:android:queue:v1'
const POST = 'https://www.instagram.com/p/post/'
const WATCH = 'https://www.youtube.com/watch?v=abcdefghijk'
const PLAYLIST = 'https://www.youtube.com/playlist?list=PLabc'

// What yt-dlp 2026.12.12 says.
const INSTAGRAM_LOGIN =
	'ERROR: [Instagram] post: Instagram sent an empty media response. Check if this post is accessible in your browser without being logged-in. If it is not, then use --cookies-from-browser or --cookies for the authentication. See  https://github.com/yt-dlp/yt-dlp/wiki/FAQ#how-do-i-pass-cookies-to-yt-dlp  for how to manually pass cookies'
const BOT_CHECK = 'ERROR: [youtube] abcdefghijk: Sign in to confirm you’re not a bot. Use --cookies-from-browser or --cookies for the authentication.'
const PRIVATE_VIDEO = "ERROR: [youtube] abcdefghijk: Private video. Sign in if you've been granted access to this video"
const UNSUPPORTED = 'ERROR: Unsupported URL: https://example.com/'
const RATE_LIMIT = 'ERROR: [generic] Unable to download webpage: HTTP Error 429: Too Many Requests'

const KINDS: Array<[string, LocalizedError['kind'], string]> = [
	['a sign-in hint', 'loginRequired', INSTAGRAM_LOGIN],
	['a site that wants a login', 'loginRequired', 'ERROR: [Instagram] post: Requested content is not available, rate-limit reached or login required.'],
	['a private account', 'loginRequired', 'ERROR: [site] 1: This account is private'],
	['members only', 'loginRequired', 'ERROR: [youtube] abcdefghijk: Join this channel to get access to members-only content like this video, and other exclusive perks.'],
	['an age check', 'ageRestricted', 'ERROR: [youtube] abcdefghijk: Sign in to confirm your age. This video may be inappropriate for some users.'],
	['a bot check', 'botBlock', BOT_CHECK],
	['a Cloudflare challenge', 'botBlock', 'ERROR: [generic] Got HTTP Error 403 caused by Cloudflare anti-bot challenge; try again with  --extractor-args "generic:impersonate"'],
	['a rate limit', 'rateLimit', RATE_LIMIT],
	['an unsupported link', 'unsupportedUrl', UNSUPPORTED],
	['an unavailable video', 'unavailable', 'ERROR: [youtube] abcdefghijk: Video unavailable. This video is no longer available'],
	['a page that is gone', 'unavailable', 'ERROR: [generic] Unable to download webpage: HTTP Error 404: Not Found (caused by <HTTPError 404: Not Found>)'],
	['a private video', 'unavailable', PRIVATE_VIDEO],
	['a timeout', 'network', "ERROR: [generic] v: Unable to download webpage: The read operation timed out (caused by TransportError('The read operation timed out'))"],
	['no DNS on Android', 'network', "ERROR: [generic] v: Unable to download webpage: Failed to resolve 'site.test' ([Errno 7] No address associated with hostname)"],
	['a full phone', 'outOfDiskSpace', 'write failed: ENOSPC (No space left on device)'],
	['something else', 'unknown', 'ERROR: [Instagram] post: There is no video in this post'],
	['a plain 403', 'unknown', 'ERROR: [generic] Unable to download webpage: HTTP Error 403: Forbidden']
]

function row(id: string, extra: Partial<QueueItem> = {}): QueueItem {
	return {
		id,
		url: POST,
		title: id,
		thumbnail: '',
		outputDir: 'Movies',
		formatLabel: 'Data saver',
		status: 'pending',
		lane: 'normal',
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

const refuse = (message: string, code = 'ytdlp'): void => void engine.probe.mockResolvedValue({json: JSON.stringify({ok: false, code, message})})

async function probeError(): Promise<ProbeError> {
	const res = await window.appApi.downloads.probe({url: POST, playlistMode: 'video'})
	if (res.ok) throw new Error('expected a failure')
	return res.error
}

async function endedRow(): Promise<QueueItem> {
	await waitFor(async () => {
		const res = await window.appApi.queue.cmd.getSnapshot()
		expect(res.ok && res.data.items[0]?.finishedAt).toBeTruthy()
	})
	const res = await window.appApi.queue.cmd.getSnapshot()
	if (!res.ok || !res.data.items[0]) throw new Error('no row')
	return res.data.items[0]
}

beforeEach(() => {
	localStorage.clear()
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	delete (window as {appApi?: unknown}).appApi
	// ExploreScreen measures its page area; jsdom has no such observer.
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe(): void {}
			disconnect(): void {}
		}
	)
	engine.probe.mockReset()
	engine.startDownload.mockReset().mockResolvedValue({ok: true, savedPath: 'Downloads/Creelbox/a.mp4', filename: 'a.mp4'})
	engine.cancelJob.mockReset().mockResolvedValue(undefined)
})

afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
})

describe('what kind of failure it is', () => {
	it.each(KINDS)('%s is %s, for a link check', async (_name, kind, raw) => {
		installAndroidBridge()
		refuse(raw)
		expect(await probeError()).toEqual({kind: 'ytdlp', error: {kind, raw}})
	})

	it.each(KINDS)('%s is %s, for a download', async (_name, kind, raw) => {
		installAndroidBridge()
		engine.startDownload.mockResolvedValue({ok: false, code: 'ytdlp', message: raw})
		await window.appApi.queue.cmd.add([row('one')])
		expect(await endedRow()).toMatchObject({status: 'error', error: {kind, raw}})
	})

	it('a call that broke is told apart too', async () => {
		installAndroidBridge()
		engine.probe.mockRejectedValue(new Error('Connection reset by peer'))
		engine.startDownload.mockRejectedValue(new Error('No space left on device'))
		expect(await probeError()).toEqual({kind: 'ytdlp', error: {kind: 'network', raw: 'Connection reset by peer'}})
		await window.appApi.queue.cmd.add([row('one')])
		expect(await endedRow()).toMatchObject({status: 'error', error: {kind: 'outOfDiskSpace', raw: 'No space left on device'}})
	})

	it('a cancelled check and an empty playlist are not yt-dlp errors', async () => {
		installAndroidBridge()
		refuse('Probe cancelled', 'cancelled')
		expect(await probeError()).toEqual({kind: 'other', code: 'cancelled', message: 'Probe cancelled'})
		refuse('This playlist has no videos.', 'playlist_empty')
		expect(await probeError()).toEqual({kind: 'other', code: 'playlist_empty', message: 'This playlist has no videos.'})
	})

	it.each([
		['cancelled', {status: 'cancelled', error: null}],
		['timeout', {status: 'paused-active', error: null}],
		['item_changed', {status: 'error', error: {kind: 'unknown', raw: SOURCE_ITEM_MISSING_MESSAGE, sourceItemMissing: true}}],
		['outOfDiskSpace', {status: 'error', error: {kind: 'outOfDiskSpace', raw: 'Not enough free space on this phone.'}}],
		['low_storage', {status: 'error', error: {kind: 'outOfDiskSpace', raw: 'Not enough free space on this phone.'}}]
	])('a download that ended with %s keeps its own outcome', async (code, expected) => {
		installAndroidBridge()
		// The text alone would name another reason.
		engine.startDownload.mockResolvedValue({ok: false, code, message: code === 'outOfDiskSpace' || code === 'low_storage' ? 'Not enough free space on this phone.' : 'HTTP Error 429'})
		await window.appApi.queue.cmd.add([row('one')])
		await waitFor(async () => {
			const res = await window.appApi.queue.cmd.getSnapshot()
			expect(res.ok && res.data.items[0]).toMatchObject(expected)
		})
	})
})

describe('what the user is told', () => {
	const type = async (url: string): Promise<void> => void fireEvent.change(await screen.findByLabelText(/Video or playlist links/i), {target: {value: url}})
	const inspect = async (url: string): Promise<HTMLElement> => {
		installAndroidBridge()
		render(<AndroidApp />)
		await type(url)
		fireEvent.click(screen.getByRole('button', {name: /Interactive/i}))
		return screen.findByRole('alert')
	}
	const buttons = (notice: HTMLElement): string[] =>
		within(notice)
			.queryAllByRole('button')
			.map(button => button.textContent ?? '')

	const expectFolded = (notice: HTMLElement, raw: string): void => {
		const details = within(notice).getByText('Technical details').closest('details')
		expect(details?.open).toBe(false)
		expect(details?.textContent).toContain(raw)
	}

	it('a site that wants a sign-in opens in Explore, on that link', async () => {
		refuse(INSTAGRAM_LOGIN)
		const notice = await inspect(POST)
		expect(notice.textContent).toMatch(/sign in to instagram\.com/i)
		expect(buttons(notice)).toEqual(['Sign in in Explore', 'Cookie settings', 'Try again'])
		const open = vi.spyOn(window.appApi.explore, 'tabCommand')
		fireEvent.click(within(notice).getByRole('button', {name: 'Sign in in Explore'}))
		expect(open).toHaveBeenCalledWith({kind: 'open', url: POST})
		expect(screen.queryByRole('alert')).toBeNull()
		expect(screen.getByRole('button', {name: 'Explore'}).getAttribute('aria-current')).toBe('page')
	})

	it('keeps what yt-dlp said one tap away, not in the message', async () => {
		refuse(INSTAGRAM_LOGIN)
		const notice = await inspect(POST)
		expectFolded(notice, INSTAGRAM_LOGIN)
	})

	it.each([
		['a bot check', BOT_CHECK, /automated/i],
		['an age check', 'ERROR: [youtube] abcdefghijk: Sign in to confirm your age. This video may be inappropriate for some users.', /age/i],
		['a private video', PRIVATE_VIDEO, /private/i]
	])('%s on YouTube asks for a cookies file, which is what YouTube can use', async (_name, raw, words) => {
		refuse(raw)
		const notice = await inspect(WATCH)
		expect(notice.textContent).toMatch(words)
		expect(buttons(notice)).toEqual(['Cookie settings', 'Try again'])
		fireEvent.click(within(notice).getByRole('button', {name: 'Cookie settings'}))
		expect(await screen.findByText('Cookies file (cookies.txt)')).toBeTruthy()
		expect(screen.queryByRole('alert')).toBeNull()
	})

	it('a cookies file goes before Explore sign-ins, also after a restart', async () => {
		localStorage.setItem('creelbox:android:settings:v1', JSON.stringify({common: {cookiesMode: 'file', cookiesPath: '/data/cookies.txt'}}))
		refuse(INSTAGRAM_LOGIN)
		const notice = await inspect(POST)
		await waitFor(() => {
			expect(notice.textContent).toMatch(/import a fresh one/i)
			expect(buttons(notice)).toEqual(['Cookie settings', 'Try again'])
		})
	})

	it('offers no Explore where the user has hidden it', async () => {
		localStorage.setItem('creelbox:android:prefs:v1', JSON.stringify({showExplore: false}))
		refuse(INSTAGRAM_LOGIN)
		expect(buttons(await inspect(POST))).toEqual(['Cookie settings', 'Try again'])
	})

	it('a rate limit says to wait, and trying again checks the link again', async () => {
		refuse(RATE_LIMIT)
		const notice = await inspect(POST)
		expect(notice.textContent).toMatch(/wait/i)
		expect(buttons(notice)).toEqual(['Try again'])
		const before = engine.probe.mock.calls.length
		fireEvent.click(within(notice).getByRole('button', {name: 'Try again'}))
		await waitFor(() => expect(engine.probe.mock.calls.length).toBe(before + 1))
	})

	it('an unsupported link offers nothing that cannot help', async () => {
		refuse(UNSUPPORTED)
		const notice = await inspect('https://example.com/')
		expect(notice.textContent).toMatch(/can’t download from this link/i)
		expect(buttons(notice)).toEqual([])
	})

	it('an unknown failure is shown in its own words', async () => {
		refuse('ERROR: [Instagram] post: There is no video in this post')
		const notice = await inspect(POST)
		expect(notice.textContent).toContain('[Instagram] post: There is no video in this post')
		expect(within(notice).queryByText('Technical details')).toBeNull()
	})

	it('a failed download explains itself the same way', async () => {
		localStorage.setItem(QUEUE_KEY, JSON.stringify([row('clip', {status: 'error', finishedAt: '2026-12-01T00:00:00.000Z', error: {kind: 'loginRequired', raw: INSTAGRAM_LOGIN}})]))
		installAndroidBridge()
		render(<AndroidApp />)
		fireEvent.click(await screen.findByRole('button', {name: /Downloads/i}))
		fireEvent.click(await screen.findByRole('button', {name: /Open details for clip/i}))
		const notice = await screen.findByRole('alert')
		// The sheet has its own Retry.
		expect(buttons(notice)).toEqual(['Sign in in Explore', 'Cookie settings'])
		expectFolded(notice, INSTAGRAM_LOGIN)
	})

	it('a missing item of a post is told in plain words, with nothing hidden', async () => {
		localStorage.setItem(QUEUE_KEY, JSON.stringify([row('clip', {status: 'error', finishedAt: '2026-12-01T00:00:00.000Z', error: {kind: 'unknown', raw: SOURCE_ITEM_MISSING_MESSAGE, sourceItemMissing: true}})]))
		installAndroidBridge()
		render(<AndroidApp />)
		fireEvent.click(await screen.findByRole('button', {name: /Downloads/i}))
		fireEvent.click(await screen.findByRole('button', {name: /Open details for clip/i}))
		expect((await screen.findByRole('alert')).textContent).toBe(SOURCE_ITEM_MISSING_MESSAGE)
	})

	it('a low-storage failure shows calm human copy without leaking internal paths', async () => {
		localStorage.setItem(QUEUE_KEY, JSON.stringify([row('clip', {status: 'error', finishedAt: '2026-12-01T00:00:00.000Z', error: {kind: 'outOfDiskSpace', raw: 'No space left at /data/user/0/com.creelbox.app/files/staging/clip'}})]))
		installAndroidBridge()
		render(<AndroidApp />)
		fireEvent.click(await screen.findByRole('button', {name: /Downloads/i}))
		fireEvent.click(await screen.findByRole('button', {name: /Open details for clip/i}))
		const notice = await screen.findByRole('alert')
		expect(notice.textContent).toMatch(/not enough free space/i)
		expect(notice.textContent).not.toContain('/data/user/0')
	})

	it('a shared playlist that cannot be read says so, and can be tried again', async () => {
		refuse('This playlist has no videos.', 'playlist_empty')
		installAndroidBridge()
		render(<AndroidApp />)
		await screen.findByLabelText(/Video or playlist links/i)
		dispatchIncomingAndroidUrl({url: PLAYLIST, source: 'share'})
		const notice = await screen.findByRole('alert')
		expect(notice.textContent).toContain('This playlist has no videos.')
		refuse(RATE_LIMIT)
		fireEvent.click(within(notice).getByRole('button', {name: 'Try again'}))
		await waitFor(() => expect(screen.getByRole('alert').textContent).toMatch(/wait/i))
	})

	it('Quick Pull of a playlist that cannot be read stays on screen with a way on, and queues nothing', async () => {
		refuse(PRIVATE_VIDEO)
		installAndroidBridge()
		render(<AndroidApp />)
		await type(PLAYLIST)
		fireEvent.click(screen.getByRole('button', {name: /Quick Pull/i}))
		const notice = await screen.findByRole('alert')
		expect(buttons(notice)).toEqual(['Cookie settings', 'Try again'])
		const res = await window.appApi.queue.cmd.getSnapshot()
		expect(res.ok && res.data.items).toEqual([])
		const before = engine.probe.mock.calls.length
		fireEvent.click(within(notice).getByRole('button', {name: 'Try again'}))
		await waitFor(() => expect(engine.probe.mock.calls.length).toBe(before + 1))
	})

	it('a cancelled check shows no error', async () => {
		refuse('Probe cancelled', 'cancelled')
		installAndroidBridge()
		render(<AndroidApp />)
		await type(POST)
		fireEvent.click(screen.getByRole('button', {name: /Interactive/i}))
		expect(await screen.findByRole('button', {name: /1\. Format/})).toBeTruthy()
		expect(screen.queryByText(/Probe cancelled/)).toBeNull()
		expect(screen.queryByRole('alert')).toBeNull()
	})
})
