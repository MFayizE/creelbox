import {act, cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {ExploreViewState} from '@shared/types.js'

const native = vi.hoisted(() => ({readClipboard: vi.fn(), requestNotificationPermission: vi.fn(), setAdBlock: vi.fn(), scanLinks: vi.fn(), tabCommand: vi.fn(), warmUp: vi.fn()}))
const listeners = vi.hoisted(() => new Map<string, (event: unknown) => void>())
const {PAGE, TABS} = vi.hoisted(() => {
	const page = {url: 'https://m.youtube.com/watch?v=abc', title: 'A video', canGoBack: true, canGoForward: false, loading: false, signedIn: false, error: null, adBlock: 'on', adBlockCount: 0} satisfies ExploreViewState
	return {PAGE: page, TABS: {tabs: [{id: 'tab-1', title: 'A video', url: page.url, atHome: false, muted: false}], activeTabId: 'tab-1'}}
})

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: () => true},
	registerPlugin: () => ({
		...native,
		addListener: (name: string, listener: (event: unknown) => void) => {
			listeners.set(name, listener)
			return Promise.resolve({remove: vi.fn()})
		},
		getPendingResults: vi.fn().mockResolvedValue({activeRuns: [], results: []}),
		getNetworkInfo: vi.fn().mockResolvedValue({connected: false, metered: false}),
		checkYtDlp: vi.fn().mockResolvedValue({ok: true, available: false}),
		getState: vi.fn().mockResolvedValue(PAGE),
		getTabs: vi.fn().mockResolvedValue(TABS),
		setActive: vi.fn().mockResolvedValue(undefined),
		setVisible: vi.fn().mockResolvedValue(undefined),
		setBounds: vi.fn().mockResolvedValue(undefined),
		getTempCacheStats: vi.fn().mockResolvedValue({ok: true, mb: 0}),
		getDeviceAbi: vi.fn().mockResolvedValue({abis: ['arm64-v8a']})
	})
}))
vi.mock('@capacitor/network', () => ({Network: {getStatus: vi.fn().mockResolvedValue({connected: true, connectionType: 'wifi'}), addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

import {AndroidApp} from '../src/AndroidApp.js'
import {installAndroidBridge} from '../src/bridge/installAndroidBridge.js'

const LINK = 'https://site.test/video/1'
const input = (): HTMLTextAreaElement => screen.getByLabelText('Video or playlist links')

function start(): void {
	installAndroidBridge()
	render(<AndroidApp />)
}

beforeEach(() => {
	window.localStorage.clear()
	window.localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe(): void {}
			disconnect(): void {}
		}
	)
	native.readClipboard.mockReset().mockResolvedValue({text: ''})
	native.requestNotificationPermission.mockReset()
	native.setAdBlock.mockReset().mockResolvedValue({enabled: false})
	native.warmUp.mockReset().mockResolvedValue({ytDlpVersion: '2026.03.17', pythonVersion: '3.11'})
	native.scanLinks.mockReset().mockResolvedValue(undefined)
	native.tabCommand.mockReset().mockResolvedValue(TABS)
})
afterEach(() => {
	cleanup()
	vi.useRealTimers()
	vi.unstubAllGlobals()
})

describe('the app that is closed while it starts', () => {
	const splash = (): string | undefined => document.querySelector('.cb-splash')?.className

	it('leaves no timer behind while the splash fades out', async () => {
		vi.useFakeTimers()
		start()
		await act(() => vi.advanceTimersByTimeAsync(300))
		expect(splash()).toBe('cb-splash hide')
		cleanup()
		expect(vi.getTimerCount()).toBe(0)
	})

	it('does nothing with answers that come later', async () => {
		vi.useFakeTimers()
		let answer = (_: object): void => undefined
		native.warmUp.mockReturnValue(new Promise(resolve => (answer = resolve)))
		start()
		await act(() => vi.advanceTimersByTimeAsync(100))
		expect(splash()).toBe('cb-splash')
		cleanup()
		answer({ytDlpVersion: '2026.03.17', pythonVersion: '3.11'})
		await Promise.resolve()
		await vi.advanceTimersByTimeAsync(0)
		expect(vi.getTimerCount()).toBe(0)
	})

	it('shows the splash once', async () => {
		vi.useFakeTimers()
		start()
		await act(() => vi.advanceTimersByTimeAsync(300))
		await act(() => vi.advanceTimersByTimeAsync(400))
		expect(splash()).toBeUndefined()
		await act(() => vi.advanceTimersByTimeAsync(1750))
		expect(splash()).toBeUndefined()
	})
})

describe('a link in the clipboard', () => {
	it('is offered once, also after the app starts again', async () => {
		native.readClipboard.mockResolvedValue({text: LINK})
		start()
		await waitFor(() => expect(input().value).toBe(LINK))
		cleanup()

		start()
		await waitFor(() => expect(native.readClipboard).toHaveBeenCalledTimes(2))
		await Promise.resolve()
		expect(input().value).toBe('')
	})

	it('is not read while the welcome page is open', async () => {
		window.localStorage.removeItem('creelbox:android:onboarded:v1')
		start()
		await new Promise(resolve => setTimeout(resolve, 300))
		expect(native.readClipboard).not.toHaveBeenCalled()
		fireEvent.click(screen.getByRole('button', {name: 'Skip'}))
		await waitFor(() => expect(native.readClipboard).toHaveBeenCalled())
	})
})

describe('the welcome page', () => {
	it.each([
		[true, 'Notifications enabled'],
		[false, 'Allow notifications']
	])('says what the system answered to the notification request: %s', async (granted, label) => {
		window.localStorage.removeItem('creelbox:android:onboarded:v1')
		native.requestNotificationPermission.mockResolvedValue({granted, requested: true})
		start()
		fireEvent.click(screen.getByRole('button', {name: 'Allow notifications'}))
		await waitFor(() => expect(native.requestNotificationPermission).toHaveBeenCalled())
		expect(await screen.findByRole('button', {name: label})).toBeTruthy()
	})
})

describe('Explore', () => {
	const openExplore = async (): Promise<void> => {
		start()
		fireEvent.click(screen.getByRole('button', {name: 'Explore'}))
		await screen.findByRole('button', {name: 'Reload page'})
	}

	it('offers the ad blocker and the settings in the tabs sheet', async () => {
		await openExplore()
		fireEvent.click(screen.getByRole('button', {name: /Switch tabs/}))
		const sheet = within(await screen.findByRole('dialog', {name: 'Explore Tabs (1)'}))
		fireEvent.click(sheet.getByRole('button', {name: 'Ad blocker'}))
		expect(native.setAdBlock).toHaveBeenCalledWith({enabled: false})
		fireEvent.click(sheet.getByRole('button', {name: 'Settings'}))
		expect(await screen.findByRole('region', {name: 'Settings'})).toBeTruthy()
	})

	it('keeps the YouTube notice closed once it was closed', async () => {
		await openExplore()
		fireEvent.click(screen.getByRole('button', {name: 'Close this notice'}))
		expect(screen.queryByText(/Google blocks sign-in/)).toBeNull()
		cleanup()
		await openExplore()
		expect(screen.queryByText(/Google blocks sign-in/)).toBeNull()
	})

	const address = (): HTMLInputElement => screen.getByLabelText('Explore address bar')

	it('selects the whole address when its field is tapped, so that typing replaces it', async () => {
		await openExplore()
		fireEvent.focus(address())
		await waitFor(() => expect(address().value).toBe(PAGE.url))
		await waitFor(() => expect([address().selectionStart, address().selectionEnd]).toEqual([0, PAGE.url.length]))
	})

	it('counts only the videos of the page that is shown', async () => {
		await openExplore()
		const tell = (event: string, payload: unknown): void => act(() => listeners.get(event)?.(payload))
		const items = [1, 2, 3].map(n => ({url: `https://vimeo.com/${n}`, title: `Video ${n}`, site: 'vimeo.com'}))
		tell('detectedLinks', {tabId: 'tab-1', items})
		expect(screen.getByRole('button', {name: '3 found'})).toBeTruthy()

		tell('tabsChanged', {tabs: [...TABS.tabs, {id: 'tab-2', title: 'Other', url: 'https://site.test/', atHome: false, muted: false}], activeTabId: 'tab-2'})
		expect(screen.queryByRole('button', {name: /found$/})).toBeNull()
		tell('tabsChanged', TABS)
		expect(screen.getByRole('button', {name: '3 found'})).toBeTruthy()

		tell('tabsChanged', {tabs: [{...TABS.tabs[0], atHome: true}], activeTabId: 'tab-1'})
		expect(screen.queryByRole('button', {name: /found$/})).toBeNull()
	})

	it('looks again for videos when the found ones are opened: scrolling may have brought more', async () => {
		await openExplore()
		act(() => listeners.get('detectedLinks')?.({tabId: 'tab-1', items: [{url: 'https://vimeo.com/1', title: 'One', site: 'vimeo.com'}]}))
		fireEvent.click(screen.getByRole('button', {name: '1 found'}))
		expect(native.scanLinks).toHaveBeenCalledOnce()
	})

	it('shows that a page is loading', async () => {
		await openExplore()
		act(() => listeners.get('stateChanged')?.({...PAGE, loading: true}))
		expect(screen.getByRole('progressbar', {name: 'Loading page'}).querySelector('span')).toBeTruthy()
	})
})
