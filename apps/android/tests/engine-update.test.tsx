import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

// The native engine, faked at the plugin boundary.
const engine = vi.hoisted(() => ({warmUp: vi.fn(), checkYtDlp: vi.fn(), updateYtDlp: vi.fn(), restartApp: vi.fn(), getNetworkInfo: vi.fn()}))

vi.mock('@capacitor/core', () => ({
	Capacitor: {isNativePlatform: () => true, getPlatform: () => 'android', isPluginAvailable: (name: string) => name === 'CreelboxEngine'},
	registerPlugin: () => ({
		...engine,
		addListener: vi.fn().mockResolvedValue({remove: vi.fn()}),
		requestNotificationPermission: vi.fn().mockResolvedValue({granted: true}),
		getTempCacheStats: vi.fn().mockResolvedValue({bytes: 0, mb: 0}),
		getDeviceAbi: vi.fn().mockResolvedValue({abi: 'arm64-v8a'}),
		readClipboard: vi.fn().mockResolvedValue({text: ''})
	})
}))
vi.mock('@capacitor/network', () => ({Network: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))
vi.mock('@capacitor/haptics', () => ({Haptics: {impact: vi.fn().mockResolvedValue(undefined)}, ImpactStyle: {Light: 'LIGHT'}}))
vi.mock('@capacitor/app', () => ({App: {addListener: vi.fn().mockResolvedValue({remove: vi.fn()})}}))

const RUNNING = {ok: true, ytDlpVersion: '2026.12.06', pythonVersion: '3.11', overlayActive: false, downloadsDir: ''}
const NEWER = {ok: true, available: true, version: '2026.12.12', current: '2026.12.06', failedBefore: false}
const NONE = {ok: true, available: false, version: '2026.12.06', current: '2026.12.06'}
const BUSY = 'yt-dlp is at work. Try again when nothing is downloading.'

/** Opens the app as after a start: nothing of the page before is left. */
async function open(): Promise<void> {
	cleanup()
	delete (window as {appApi?: unknown}).appApi
	vi.resetModules()
	const [{AndroidApp}, {installAndroidBridge}] = await Promise.all([import('../src/AndroidApp.js'), import('../src/bridge/installAndroidBridge.js')])
	installAndroidBridge()
	render(<AndroidApp />)
	await waitFor(() => expect(engine.warmUp).toHaveBeenCalled())
}

async function openUpdates(): Promise<void> {
	await open()
	fireEvent.click(screen.getByRole('button', {name: 'Open Settings'}))
	fireEvent.click(await screen.findByText('Diagnostics & Updates'))
}
const press = async (name: string | RegExp): Promise<boolean> => fireEvent.click(await screen.findByRole('button', {name}))
/** Long enough for a check that must not happen. */
const settle = async (): Promise<void> => new Promise(resolve => setTimeout(resolve, 60))

beforeEach(() => {
	localStorage.clear()
	localStorage.setItem('creelbox:android:onboarded:v1', 'true')
	for (const mock of Object.values(engine)) mock.mockReset()
	engine.warmUp.mockResolvedValue(RUNNING)
	engine.checkYtDlp.mockResolvedValue(NONE)
	engine.updateYtDlp.mockResolvedValue({ok: true, updated: true, version: '2026.12.12', restartRequired: true})
	engine.restartApp.mockResolvedValue({ok: true})
	// Not checked by itself unless a test wants it.
	engine.getNetworkInfo.mockResolvedValue({connected: true, metered: true})
})

afterEach(cleanup)

describe('updating yt-dlp in Settings', () => {
	it('checks first, installs only when asked to, and then says that a restart is needed', async () => {
		engine.checkYtDlp.mockResolvedValue(NEWER)
		await openUpdates()
		await press('Check for yt-dlp Update')
		expect(await screen.findByText('yt-dlp 2026.12.12 is available.')).toBeTruthy()
		expect(engine.updateYtDlp).not.toHaveBeenCalled()

		await press('Install yt-dlp 2026.12.12')
		expect(await screen.findByText('yt-dlp 2026.12.12 is installed. Creelbox uses it after a restart.')).toBeTruthy()
		expect(engine.updateYtDlp).toHaveBeenCalledTimes(1)
		expect(engine.restartApp).not.toHaveBeenCalled()
		// The version in use is still the old one, and shown as such.
		expect(screen.getByText('yt-dlp 2026.12.06')).toBeTruthy()

		await press('Restart Creelbox')
		await waitFor(() => expect(engine.restartApp).toHaveBeenCalledTimes(1))
	})

	it('says so when there is nothing newer', async () => {
		await openUpdates()
		await press('Check for yt-dlp Update')
		expect(await screen.findByText('yt-dlp is up to date.')).toBeTruthy()
		expect(engine.updateYtDlp).not.toHaveBeenCalled()
	})

	it('says why an update was refused, and lets the user try again', async () => {
		engine.checkYtDlp.mockResolvedValue(NEWER)
		engine.updateYtDlp.mockResolvedValueOnce({ok: false, code: 'busy', message: BUSY})
		await openUpdates()
		await press('Check for yt-dlp Update')
		await press('Install yt-dlp 2026.12.12')
		expect(await screen.findByText(BUSY)).toBeTruthy()
		await press('Install yt-dlp 2026.12.12')
		expect(await screen.findByRole('button', {name: 'Restart Creelbox'})).toBeTruthy()
	})

	it('says why a check failed', async () => {
		engine.checkYtDlp.mockResolvedValueOnce({ok: false, code: 'failed', message: 'Could not reach PyPI: no route'}).mockRejectedValueOnce(new Error('plugin gone'))
		await openUpdates()
		await press('Check for yt-dlp Update')
		expect(await screen.findByText('Could not reach PyPI: no route')).toBeTruthy()
		await press('Check for yt-dlp Update')
		expect(await screen.findByText('plugin gone')).toBeTruthy()
	})

	it('says why it does not restart now', async () => {
		engine.warmUp.mockResolvedValue({...RUNNING, pendingVersion: '2026.12.12'})
		engine.restartApp.mockResolvedValue({ok: false, message: 'A download is running. Restart Creelbox when it is done.'})
		await openUpdates()
		// Installed before this page was loaded.
		await press('Restart Creelbox')
		expect(await screen.findByText('A download is running. Restart Creelbox when it is done.')).toBeTruthy()
		expect(screen.getByRole('button', {name: 'Restart Creelbox'})).toBeTruthy()
	})
})

describe('looking for a yt-dlp update by itself', () => {
	beforeEach(() => {
		engine.getNetworkInfo.mockResolvedValue({connected: true, metered: false})
		engine.checkYtDlp.mockResolvedValue(NEWER)
	})
	afterEach(() => vi.useRealTimers())

	it('tells about a new version and installs nothing', async () => {
		await open()
		expect(await screen.findByText('yt-dlp 2026.12.12 is available in Settings')).toBeTruthy()
		expect(engine.updateYtDlp).not.toHaveBeenCalled()
		fireEvent.click(screen.getByRole('button', {name: 'Open Settings'}))
		fireEvent.click(await screen.findByText('Diagnostics & Updates'))
		expect(await screen.findByRole('button', {name: 'Install yt-dlp 2026.12.12'})).toBeTruthy()
	})

	it('looks once a day', async () => {
		vi.useFakeTimers({toFake: ['Date'], now: new Date('2026-12-20T10:00:00Z')})
		await open()
		await waitFor(() => expect(engine.checkYtDlp).toHaveBeenCalledTimes(1))
		await settle()
		vi.setSystemTime(new Date('2026-12-21T09:00:00Z'))
		await open()
		await settle()
		expect(engine.checkYtDlp).toHaveBeenCalledTimes(1)
		vi.setSystemTime(new Date('2026-12-21T10:01:00Z'))
		await open()
		await waitFor(() => expect(engine.checkYtDlp).toHaveBeenCalledTimes(2))
	})

	it.each([
		{name: 'on mobile data', network: {connected: true, metered: true}, warm: RUNNING},
		{name: 'without a connection', network: {connected: false, metered: false}, warm: RUNNING},
		{name: 'when an update already waits for a restart', network: {connected: true, metered: false}, warm: {...RUNNING, pendingVersion: '2026.12.12'}}
	])('does not look $name', async ({network, warm}) => {
		engine.getNetworkInfo.mockResolvedValue(network)
		engine.warmUp.mockResolvedValue(warm)
		await open()
		await settle()
		expect(engine.checkYtDlp).not.toHaveBeenCalled()
	})

	it('keeps quiet about a failure, and tries again at the next start', async () => {
		engine.checkYtDlp.mockResolvedValue({ok: false, code: 'failed', message: 'Could not reach PyPI'})
		await open()
		await waitFor(() => expect(engine.checkYtDlp).toHaveBeenCalledTimes(1))
		await settle()
		expect(screen.queryByText(/PyPI/)).toBeNull()
		await open()
		await waitFor(() => expect(engine.checkYtDlp).toHaveBeenCalledTimes(2))
	})

	it('does not offer a version that did not work here', async () => {
		engine.checkYtDlp.mockResolvedValue({...NEWER, failedBefore: true})
		await open()
		await waitFor(() => expect(engine.checkYtDlp).toHaveBeenCalledTimes(1))
		await settle()
		expect(screen.queryByText(/is available/)).toBeNull()
	})
})

it('never installs an update because the engine is started again', async () => {
	await open()
	await window.appApi.app.warmUp({force: true})
	expect(engine.updateYtDlp).not.toHaveBeenCalled()
})
