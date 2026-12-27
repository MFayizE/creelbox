import {act, cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

const engine = vi.hoisted(() => ({startDownload: vi.fn(), probe: vi.fn(), chooseFile: vi.fn(), chooseFolder: vi.fn()}))

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
		getNetworkInfo: vi.fn().mockResolvedValue({connected: true, metered: false}),
		getTempCacheStats: vi.fn().mockResolvedValue({bytes: 0, mb: 0}),
		getDeviceAbi: vi.fn().mockResolvedValue({abi: 'arm64-v8a'}),
		warmUp: vi.fn().mockResolvedValue({ok: true, ytDlpVersion: '2026.12.12', pythonVersion: '3.11', overlayActive: false, downloadsDir: ''}),
		readClipboard: vi.fn().mockResolvedValue({text: ''}),
		cancelJob: vi.fn().mockResolvedValue(undefined),
		takeWaitingLinks: vi.fn().mockResolvedValue({links: []})
	})
}))
vi.mock('@capacitor/network', () => ({Network: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import {AndroidApp} from '../src/AndroidApp.js'
import {invokeAndroidBackHandler} from '../src/bridge/androidBackButton.js'
import {applyNativeInsets} from '../src/bridge/insetsPlugin.js'
import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'

const PROFILES = 'creelbox:android:profiles:v1'
const PINS = 'creelbox:android:pinned-profiles:v1'
const ACTIVE = 'creelbox:android:active-profile:v1'
const LIST = 'https://www.youtube.com/playlist?list=PL1'
const LIST_ENTRIES = [1, 2].map(n => ({id: `v${n}`, url: `https://www.youtube.com/watch?v=v${n}`, title: `Part ${n}`, thumbnail: '', duration: 10, playlistIndex: n, videoId: `v${n}`, uploader: null}))

const click = (name: string | RegExp): boolean => fireEvent.click(screen.getByRole('button', {name}))
const pressed = (name: string | RegExp, within_: HTMLElement = document.body): string | null => within(within_).getByRole('button', {name}).getAttribute('aria-pressed')
const stored = (key: string): unknown => JSON.parse(localStorage.getItem(key) ?? 'null')
/** The Android Back button. False means that Android leaves the app. */
function back(): boolean {
	let handled = false
	act(() => {
		handled = invokeAndroidBackHandler()
	})
	return handled
}

async function open(): Promise<void> {
	installAndroidBridge()
	render(<AndroidApp />)
	await act(() => Promise.resolve())
}

async function openInteractive(): Promise<void> {
	engine.probe.mockResolvedValue({json: JSON.stringify({ok: true, kind: 'playlist', extractor: 'youtube', extractorKey: 'YoutubeTab', webpageUrl: LIST, playlistId: 'PL1', playlistTitle: 'A list', entries: LIST_ENTRIES})})
	fireEvent.change(screen.getByLabelText('Video or playlist links'), {target: {value: LIST}})
	click('Interactive')
	await screen.findByText('Part 1')
}

beforeEach(() => {
	localStorage.clear()
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	delete (window as {appApi?: unknown}).appApi
	for (const call of Object.values(engine)) call.mockReset()
})
afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
	vi.restoreAllMocks()
})

describe('Back goes one step back', () => {
	it('from a page of Settings to its list, and then out of Settings', async () => {
		await open()
		click('Open Settings')
		fireEvent.click(screen.getByText('Storage'))
		expect(back()).toBe(true)
		expect(screen.getByRole('heading', {name: 'Settings'})).toBeTruthy()
		expect(back()).toBe(true)
		expect(screen.queryByRole('region', {name: 'Settings'})).toBeNull()
		expect(back()).toBe(false)
	})

	it('through the steps of Interactive, with the choice kept', async () => {
		await open()
		await openInteractive()
		fireEvent.click(screen.getByRole('checkbox', {name: /Part 2/}))
		click('Format (1)')
		click('Review')
		expect(back()).toBe(true)
		expect(screen.getByRole('group', {name: 'Resolution'})).toBeTruthy()
		expect(back()).toBe(true)
		expect(screen.getByRole('checkbox', {name: /Part 2/}).getAttribute('aria-checked')).toBe('false')
		expect(back()).toBe(true)
		expect(screen.queryByRole('dialog')).toBeNull()
	})

	it('out of the app on the welcome page', async () => {
		localStorage.clear()
		await open()
		expect(screen.getByRole('dialog', {name: 'Welcome to Creelbox'})).toBeTruthy()
		expect(back()).toBe(false)
	})
})

describe('the keyboard', () => {
	const keyboard = (ime: number): void => applyNativeInsets({top: 24, bottom: 16, left: 0, right: 0, ime, imeVisible: ime > 0})

	it('brings the field that is typed in back into view', async () => {
		await open()
		const field = screen.getByLabelText('Video or playlist links')
		const list = document.querySelector<HTMLElement>('.cb-body')!
		list.style.overflowY = 'auto'
		const at = (top: number, height: number) => (): DOMRect => new DOMRect(0, top, 300, height)
		list.getBoundingClientRect = at(88, 200)
		field.getBoundingClientRect = at(270, 60)
		field.focus()
		keyboard(300)
		await waitFor(() => expect(list.scrollTop).toBe(50))

		field.getBoundingClientRect = at(100, 60)
		keyboard(280)
		await new Promise(resolve => setTimeout(resolve, 60))
		expect(list.scrollTop).toBe(50)
	})
})

describe('the theme "System"', () => {
	it('follows the phone while the app is open', async () => {
		let dark = false
		const listeners = new Set<() => void>()
		vi.stubGlobal('matchMedia', () => ({
			get matches() {
				return dark
			},
			addEventListener: (_: string, listener: () => void) => listeners.add(listener),
			removeEventListener: (_: string, listener: () => void) => listeners.delete(listener)
		}))
		localStorage.setItem('creelbox:android:theme:v1', 'system')
		await open()
		expect(document.documentElement.dataset.theme).toBe('light')
		act(() => {
			dark = true
			for (const listener of listeners) listener()
		})
		expect(document.documentElement.dataset.theme).toBe('dark')
		click('Switch to light theme')
		expect(listeners.size).toBe(0)
	})
})

describe('what is chosen is said, not only coloured', () => {
	it('in Interactive, the profile picker and the profile filters', async () => {
		await open()
		await openInteractive()
		click('Format (2)')
		const resolution = screen.getByRole('group', {name: 'Resolution'})
		expect(pressed('Up to 1080p', resolution)).toBe('true')
		expect(pressed('Up to 720p', resolution)).toBe('false')
		expect(pressed('Smart TV H.264', screen.getByRole('group', {name: 'Codec'}))).toBe('true')
		fireEvent.click(screen.getByRole('button', {name: 'Close'}))

		fireEvent.click(screen.getByRole('button', {name: /tap to switch/}))
		const picker = screen.getByRole('dialog', {name: 'Choose Active Profile'})
		expect(pressed(/^Full HD 1080p/, picker)).toBe('true')
		expect(pressed(/^Data saver/, picker)).toBe('false')
		back()

		click('Profiles')
		expect(pressed('All')).toBe('true')
		expect(pressed('Hidden')).toBe('false')
		fireEvent.click(screen.getAllByRole('button', {name: 'Edit'})[0])
		expect(pressed('Smart TV H.264')).toBe('true')
		expect(pressed('Up to 1080p')).toBe('true')
		expect(pressed('Up to 4K')).toBe('false')
	})
})

describe('profiles', () => {
	const pin = (name: string): HTMLElement => screen.getByRole('button', {name: `Pin ${name}`})
	const hide = (name: string): boolean => fireEvent.click(screen.getByRole('switch', {name: `Show ${name} in profile list`}))
	const openProfiles = async (): Promise<void> => {
		await open()
		click('Profiles')
	}
	const names = (): string[] => (stored(PROFILES) as Array<{name: string}>).map(profile => profile.name)

	it('of your own can be deleted, after a question', async () => {
		await openProfiles()
		click('New')
		fireEvent.change(screen.getByLabelText('Profile name'), {target: {value: 'For the train'}})
		click('Save Profile')
		fireEvent.click(pin('For the train'))
		fireEvent.click(screen.getAllByRole('button', {name: 'Use'})[0])
		expect(localStorage.getItem(ACTIVE)).toMatch(/^custom-/)

		fireEvent.click(screen.getAllByRole('button', {name: 'Edit'})[0])
		click('Delete profile')
		expect(names()).toContain('For the train')
		fireEvent.click(within(screen.getByRole('alertdialog')).getByRole('button', {name: 'Delete'}))
		expect(names()).not.toContain('For the train')
		expect(screen.queryByRole('dialog')).toBeNull()
		expect(localStorage.getItem(ACTIVE)).toBe('1080p')
		expect(stored(PINS)).toEqual(['1080p', 'best', '720p', 'audio'])
	})

	it('that came with the app can only be hidden', async () => {
		await openProfiles()
		fireEvent.click(screen.getAllByRole('button', {name: 'Edit'})[0])
		expect(screen.getByRole('button', {name: 'Save Profile'})).toBeTruthy()
		expect(screen.queryByRole('button', {name: 'Delete profile'})).toBeNull()
	})

	it('that are hidden stay unpinned after a restart, and are not the active one', async () => {
		await openProfiles()
		hide('Full HD 1080p')
		expect(stored(PINS)).toEqual(['best', '720p', 'audio'])
		expect(localStorage.getItem(ACTIVE)).toBe('best')
		cleanup()
		await openProfiles()
		expect(screen.getByText('Pinned to Pull (3/5)')).toBeTruthy()
	})

	it('cannot all be hidden', async () => {
		localStorage.setItem(PROFILES, JSON.stringify([{id: 'one', name: 'One', codec: 'MP4 · H.264', tier: '1080', res: 'Up to 1080p', opt: 'tv', subfolder: 'One', icon: 'film'}]))
		localStorage.setItem(ACTIVE, 'one')
		await openProfiles()
		hide('One')
		expect(screen.getByRole('switch', {name: 'Show One in profile list'}).getAttribute('aria-checked')).toBe('true')
		expect(screen.getByText('Keep at least one profile visible')).toBeTruthy()
	})

	it('keep the five pins: a sixth is refused', async () => {
		await openProfiles()
		fireEvent.click(pin('4K UHD 2160p'))
		fireEvent.click(pin('Data saver 480p'))
		expect(stored(PINS)).toEqual(['1080p', 'best', '720p', 'audio', '4k'])
		expect(screen.getByText('Five profiles are pinned already. Unpin one first.')).toBeTruthy()
	})

	it('changed from sound to video are found under Video', async () => {
		await openProfiles()
		click('Audio & Subs')
		fireEvent.click(screen.getByRole('button', {name: 'Edit'}))
		click('Up to 720p')
		click('Save Profile')
		expect(screen.queryByRole('button', {name: 'Edit'})).toBeNull()
		click('Video')
		expect(screen.getByRole('switch', {name: 'Show Audio only in profile list'})).toBeTruthy()
	})
})

describe('the cookies file', () => {
	const choose = async (): Promise<void> => {
		await open()
		click('Open Settings')
		fireEvent.click(screen.getByText('Cookies & Sign-Ins'))
		click('Import cookies.txt')
		await act(() => Promise.resolve())
	}

	it.each([
		['not_cookies', 'This is not a cookies.txt file. Nothing was changed.'],
		['unreadable', 'Could not read this file. Try again or choose another one.'],
		['no_picker', 'No app on this phone can show files.']
	])('that cannot be used is refused with a reason: %s', async (reason, text) => {
		engine.chooseFile.mockResolvedValue({cancelled: false, reason})
		await choose()
		expect(await screen.findByText(text)).toBeTruthy()
		expect(screen.getByRole('button', {name: 'Dismiss'})).toBeTruthy()
		expect(screen.getByText('No cookies file selected')).toBeTruthy()
	})

	it('that was not chosen changes nothing and says nothing', async () => {
		engine.chooseFile.mockResolvedValue({cancelled: true})
		await choose()
		expect(screen.queryByRole('status')).toBeNull()
	})
})
