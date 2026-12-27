import {cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import type {ExploreViewState} from '@shared/types.js'

const native = vi.hoisted(() => ({readClipboard: vi.fn(), requestNotificationPermission: vi.fn(), setAdBlock: vi.fn()}))
const {PAGE, TABS} = vi.hoisted(() => {
	const page = {url: 'https://m.youtube.com/watch?v=abc', title: 'A video', canGoBack: true, canGoForward: false, loading: false, signedIn: false, error: null, adBlock: 'on', adBlockCount: 0} satisfies ExploreViewState
	return {PAGE: page, TABS: {tabs: [{id: 'tab-1', title: 'A video', url: page.url, atHome: false, muted: false}], activeTabId: 'tab-1'}}
})

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: () => true},
	registerPlugin: () => ({
		...native,
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
		getPendingResults: vi.fn().mockResolvedValue({activeRuns: [], results: []}),
		getNetworkInfo: vi.fn().mockResolvedValue({connected: false, metered: false}),
		warmUp: vi.fn().mockResolvedValue({ytDlpVersion: '2026.03.17', pythonVersion: '3.11'}),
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
})
afterEach(() => {
	cleanup()
	vi.unstubAllGlobals()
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
})
