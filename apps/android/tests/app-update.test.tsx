import {act, cleanup, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

const engine = vi.hoisted(() => ({getNetworkInfo: vi.fn(), installApkFromUrl: vi.fn()}))
const listeners = vi.hoisted(() => new Map<string, (event: unknown) => void>())

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: (name: string, listener: (event: unknown) => void) => {
			listeners.set(name, listener)
			return Promise.resolve({remove: vi.fn()})
		},
		warmUp: vi.fn().mockResolvedValue({ok: true, ytDlpVersion: '2026.12.06', pythonVersion: '3.11', overlayActive: false, downloadsDir: ''}),
		checkYtDlp: vi.fn().mockResolvedValue({ok: true, available: false}),
		getTempCacheStats: vi.fn().mockResolvedValue({bytes: 0, mb: 0}),
		getDeviceAbi: vi.fn().mockResolvedValue({abi: 'arm64-v8a'}),
		readClipboard: vi.fn().mockResolvedValue({text: ''})
	})
}))
vi.mock('@capacitor/network', () => ({Network: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

const fetched = vi.fn()
const release = (version: string): void => {
	const apk = `https://github.com/MFayizE/creelbox/releases/download/v${version}/Creelbox-android-arm64-v8a.apk`
	fetched.mockImplementation(() => Promise.resolve(new Response(JSON.stringify({tag_name: `v${version}`, html_url: 'https://github.com/MFayizE/creelbox/releases', assets: [{name: 'Creelbox-android-arm64-v8a.apk', browser_download_url: apk}]}))))
}
const NOTICE = 'Creelbox 99.1.0 is available'

/** Opens the app as after a start: nothing of the page before is left. */
async function open(): Promise<void> {
	cleanup()
	delete (window as {appApi?: unknown}).appApi
	vi.resetModules()
	const [{AndroidApp}, {installAndroidBridge}] = await Promise.all([import('../src/AndroidApp.js'), import('../src/bridge/installAndroidBridge.js')])
	installAndroidBridge()
	render(<AndroidApp />)
	await waitFor(() => expect(engine.getNetworkInfo).toHaveBeenCalled())
}
const settle = async (): Promise<void> => act(() => new Promise<void>(resolve => setTimeout(resolve, 60)))
const press = async (name: string | RegExp): Promise<boolean> => fireEvent.click(await screen.findByRole('button', {name}))
const loaded = (percent: number): void => {
	act(() => listeners.get('updateProgress')?.({percent, bytesPerSecond: 1, transferred: percent, total: 100}))
}

beforeEach(() => {
	localStorage.clear()
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	engine.getNetworkInfo.mockReset().mockResolvedValue({connected: true, metered: false})
	engine.installApkFromUrl.mockReset().mockResolvedValue({ok: true})
	fetched.mockReset()
	vi.stubGlobal('fetch', fetched)
	release('99.1.0')
})
afterEach(() => {
	cleanup()
	vi.useRealTimers()
	vi.unstubAllGlobals()
})

describe('a new version of the app', () => {
	it('is told on Pull, and nothing is loaded before the user asks', async () => {
		await open()
		expect(await screen.findByText(NOTICE)).toBeTruthy()
		expect(engine.installApkFromUrl).not.toHaveBeenCalled()
	})

	it('is not told again after "Later", but a newer one is', async () => {
		vi.useFakeTimers({toFake: ['Date'], now: new Date('2026-12-20T10:00:00Z')})
		await open()
		await screen.findByText(NOTICE)
		await press('Later')
		expect(screen.queryByText(NOTICE)).toBeNull()

		vi.setSystemTime(new Date('2026-12-21T10:01:00Z'))
		await open()
		await waitFor(() => expect(fetched).toHaveBeenCalledTimes(2))
		await settle()
		expect(screen.queryByText(NOTICE)).toBeNull()

		vi.setSystemTime(new Date('2026-12-22T10:02:00Z'))
		release('99.2.0')
		await open()
		expect(await screen.findByText('Creelbox 99.2.0 is available')).toBeTruthy()
	})

	it('is looked for once a day', async () => {
		vi.useFakeTimers({toFake: ['Date'], now: new Date('2026-12-20T10:00:00Z')})
		release('0.0.1')
		await open()
		await waitFor(() => expect(fetched).toHaveBeenCalledTimes(1))
		await settle()
		vi.setSystemTime(new Date('2026-12-21T09:00:00Z'))
		await open()
		await settle()
		expect(fetched).toHaveBeenCalledTimes(1)
	})

	it.each([
		['on mobile data', {connected: true, metered: true}],
		['without a connection', {connected: false, metered: false}]
	])('is not looked for %s', async (_, network) => {
		engine.getNetworkInfo.mockResolvedValue(network)
		await open()
		await settle()
		expect(fetched).not.toHaveBeenCalled()
	})

	it('that could not be looked for is no reason to disturb', async () => {
		fetched.mockRejectedValue(new TypeError('Failed to fetch'))
		await open()
		await waitFor(() => expect(fetched).toHaveBeenCalled())
		await settle()
		expect(screen.queryByText(/Failed to fetch|is available/)).toBeNull()
		await open()
		await waitFor(() => expect(fetched).toHaveBeenCalledTimes(2))
	})

	it('shows how far it is loaded, and is loaded once', async () => {
		let done = (_: {ok: boolean}): void => undefined
		engine.installApkFromUrl.mockReturnValue(new Promise(resolve => (done = resolve)))
		await open()
		await press('Update')
		loaded(41.7)
		expect(screen.getByRole('progressbar', {name: 'Loading Creelbox 99.1.0'}).getAttribute('aria-valuenow')).toBe('42')
		expect(screen.queryByRole('button', {name: 'Update'})).toBeNull()

		await press('Open Settings')
		fireEvent.click(await screen.findByText('Diagnostics & Updates'))
		const settings = within(screen.getByRole('region', {name: 'Settings'}))
		expect(settings.getByRole('progressbar')).toBeTruthy()
		expect(settings.queryByRole('button', {name: /^Install v/})).toBeNull()
		expect(settings.getByRole('button', {name: 'Check for App Update'}).hasAttribute('disabled')).toBe(true)
		expect(engine.installApkFromUrl).toHaveBeenCalledOnce()

		await act(async () => done({ok: true}))
		expect(settings.queryByRole('progressbar')).toBeNull()
		expect(settings.getByRole('button', {name: 'Install v99.1.0'})).toBeTruthy()
	})

	it('that Android does not let the app install says what to do, for as long as it takes', async () => {
		const text = 'Allow Creelbox to install unknown apps, then come back and try again.'
		engine.installApkFromUrl.mockResolvedValue({ok: false, needsPermission: true, message: text})
		await open()
		await press('Open Settings')
		fireEvent.click(await screen.findByText('Diagnostics & Updates'))
		await press('Install v99.1.0')
		expect(await within(screen.getByRole('region', {name: 'Settings'})).findByText(text)).toBeTruthy()
		expect(document.querySelector('.cb-toast')).toBeNull()
	})

	it('can be looked for in Settings, also on mobile data', async () => {
		engine.getNetworkInfo.mockResolvedValue({connected: true, metered: true})
		release('0.0.1')
		await open()
		await press('Open Settings')
		fireEvent.click(await screen.findByText('Diagnostics & Updates'))
		await press('Check for App Update')
		expect(await screen.findByText('You are on the latest release.')).toBeTruthy()
	})
})
