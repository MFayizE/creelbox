import {describe, expect, it, vi, beforeEach, afterEach} from 'vite-plus/test'

// Must mock electron and electron-updater before importing the module under test
vi.mock('electron', () => ({app: {getVersion: vi.fn().mockReturnValue('1.0.0'), getName: vi.fn().mockReturnValue('creelbox'), relaunch: vi.fn(), quit: vi.fn(), exit: vi.fn()}, ipcMain: {handle: vi.fn(), removeHandler: vi.fn()}}))

vi.mock('electron-updater', () => {
	const au = {autoDownload: true, autoInstallOnAppQuit: true, on: vi.fn(), removeAllListeners: vi.fn(), setFeedURL: vi.fn(), checkForUpdates: vi.fn().mockResolvedValue(undefined), downloadUpdate: vi.fn().mockResolvedValue(undefined), quitAndInstall: vi.fn()}
	return {default: {autoUpdater: au}, autoUpdater: au}
})

vi.mock('@main/installChannel', () => ({detectInstallChannel: vi.fn().mockReturnValue('direct')}))

vi.mock('@main/services/binary/HomebrewRepair.js', () => ({canMoveUnderHomebrew: vi.fn().mockResolvedValue(false), upgradeCreelboxWithHomebrew: vi.fn(), installCreelboxWithHomebrew: vi.fn()}))

vi.mock('@main/services/updater/appImageWritable.js', () => ({canSelfUpdateAppImage: vi.fn().mockResolvedValue(true)}))

vi.mock('@main/services/updater/MacSelfUpdater.js', () => ({canSelfUpdateMacBundle: vi.fn().mockResolvedValue(false), installMacZipUpdate: vi.fn().mockResolvedValue(undefined)}))

import {app, ipcMain} from 'electron'
import {detectInstallChannel} from '@main/installChannel.js'
import {canMoveUnderHomebrew, installCreelboxWithHomebrew} from '@main/services/binary/HomebrewRepair.js'
import {canSelfUpdateAppImage} from '@main/services/updater/appImageWritable.js'
import {canSelfUpdateMacBundle, installMacZipUpdate} from '@main/services/updater/MacSelfUpdater.js'
import {autoUpdater} from 'electron-updater'
import {registerUpdaterHandlers, UPDATE_RECHECK_INTERVAL_MS} from '@main/ipc/registerUpdaterHandlers.js'
import {setTrustedIpcSender} from '@main/ipc/utils.js'
import {IPC_CHANNELS} from '@shared/ipc.js'
import log from 'electron-log/main.js'

type EventName = 'update-available' | 'update-not-available' | 'download-progress' | 'update-downloaded' | 'error'
type HandlerMap = Partial<Record<EventName, (...args: unknown[]) => void>>

function makeWindow(isDestroyed = false) {
	const mainFrame = {url: 'file:///app/index.html'}
	const webContents = {send: vi.fn(), mainFrame}
	setTrustedIpcSender(webContents as unknown as Electron.WebContents)
	return {isDestroyed: vi.fn().mockReturnValue(isDestroyed), webContents} as unknown as Electron.BrowserWindow
}

function trustedEventFor(win: Electron.BrowserWindow) {
	return {sender: win.webContents, senderFrame: (win.webContents as unknown as {mainFrame: unknown}).mainFrame}
}

function captureUpdaterHandlers(): HandlerMap {
	const handlers: HandlerMap = {}
	vi.mocked(autoUpdater.on).mockImplementation((event: string, fn: any) => {
		handlers[event as EventName] = fn
		return autoUpdater
	})
	return handlers
}

// The listener is fire-and-forget (it probes for brew before notifying), so
// flush the microtask queue instead of awaiting its return value.
async function fireUpdateAvailable(handlers: HandlerMap, info: {version: string} & Record<string, unknown>): Promise<void> {
	handlers['update-available']!(info)
	await vi.advanceTimersByTimeAsync(0)
}

const noQuitGate = {prepareForExit: vi.fn(() => Promise.resolve())}

describe('registerUpdaterHandlers', () => {
	const origPlatform = process.platform

	beforeEach(() => {
		vi.clearAllMocks()
		vi.useFakeTimers()
		Object.defineProperty(process, 'platform', {value: 'win32', configurable: true})
	})

	afterEach(() => {
		vi.useRealTimers()
		Object.defineProperty(process, 'platform', {value: origPlatform, configurable: true})
	})

	it('disables autoDownload and autoInstallOnAppQuit', () => {
		captureUpdaterHandlers()
		registerUpdaterHandlers(makeWindow(), noQuitGate)
		expect(autoUpdater.autoDownload).toBe(false)
		expect(autoUpdater.autoInstallOnAppQuit).toBe(false)
	})

	it('registers handlers for update-available, update-downloaded, and error', () => {
		registerUpdaterHandlers(makeWindow(), noQuitGate)
		const registeredEvents = vi.mocked(autoUpdater.on).mock.calls.map(c => c[0])
		expect(registeredEvents).toContain('update-available')
		expect(registeredEvents).toContain('update-downloaded')
		expect(registeredEvents).toContain('error')
	})

	it('sends updater:available IPC with correct payload on update-available', async () => {
		const handlers = captureUpdaterHandlers()
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)

		await fireUpdateAvailable(handlers, {version: '2.0.0'})

		expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({version: '2.0.0', currentVersion: '1.0.0', installChannel: expect.any(String)}))
	})

	it('forwards installChannel from runtime detection', async () => {
		vi.resetModules()
		vi.doMock('@main/installChannel', () => ({detectInstallChannel: vi.fn().mockReturnValue('scoop')}))
		vi.doMock('electron', () => ({app: {getVersion: vi.fn().mockReturnValue('1.0.0'), getName: vi.fn().mockReturnValue('creelbox')}, ipcMain: {handle: vi.fn(), removeHandler: vi.fn()}}))
		vi.doMock('electron-updater', () => {
			const au = {autoDownload: true, autoInstallOnAppQuit: true, on: vi.fn(), removeAllListeners: vi.fn(), setFeedURL: vi.fn(), checkForUpdates: vi.fn().mockResolvedValue(undefined), downloadUpdate: vi.fn().mockResolvedValue(undefined), quitAndInstall: vi.fn()}
			return {default: {autoUpdater: au}, autoUpdater: au}
		})
		const {registerUpdaterHandlers: registerWithScoop} = await import('@main/ipc/registerUpdaterHandlers.js')
		const {autoUpdater: scopedAutoUpdater} = await import('electron-updater')

		const handlers: HandlerMap = {}
		vi.mocked(scopedAutoUpdater.on).mockImplementation((event: string, fn: any) => {
			handlers[event as EventName] = fn
			return scopedAutoUpdater
		})
		const win = makeWindow()
		registerWithScoop(win, noQuitGate)
		await fireUpdateAvailable(handlers, {version: '2.0.0'})

		expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({installChannel: 'scoop'}))

		vi.doUnmock('@main/installChannel')
		vi.doUnmock('electron')
		vi.doUnmock('electron-updater')
		vi.resetModules()
	})

	it('checks for updates under Flatpak and reports them with the flatpak channel', async () => {
		vi.resetModules()
		vi.doMock('@main/installChannel', () => ({detectInstallChannel: vi.fn().mockReturnValue('flatpak')}))
		vi.doMock('electron', () => ({app: {getVersion: vi.fn().mockReturnValue('1.0.0'), getName: vi.fn().mockReturnValue('creelbox')}, ipcMain: {handle: vi.fn(), removeHandler: vi.fn()}}))
		vi.doMock('electron-updater', () => {
			const au = {autoDownload: true, autoInstallOnAppQuit: true, forceDevUpdateConfig: false, on: vi.fn(), removeAllListeners: vi.fn(), setFeedURL: vi.fn(), checkForUpdates: vi.fn().mockResolvedValue(undefined), downloadUpdate: vi.fn().mockResolvedValue(undefined), quitAndInstall: vi.fn()}
			return {default: {autoUpdater: au}, autoUpdater: au}
		})
		const {registerUpdaterHandlers: registerWithFlatpak} = await import('@main/ipc/registerUpdaterHandlers.js')
		const {autoUpdater: scopedAutoUpdater} = await import('electron-updater')
		const handlers: HandlerMap = {}
		vi.mocked(scopedAutoUpdater.on).mockImplementation((event: string, fn: any) => {
			handlers[event as EventName] = fn
			return scopedAutoUpdater
		})

		const win = makeWindow()
		registerWithFlatpak(win, noQuitGate)
		vi.advanceTimersByTime(5_000)
		await fireUpdateAvailable(handlers, {version: '2.0.0'})

		// The Linux updater refuses to check without $APPIMAGE; Flatpak has none.
		expect(scopedAutoUpdater.forceDevUpdateConfig).toBe(true)
		expect(scopedAutoUpdater.checkForUpdates).toHaveBeenCalledOnce()
		expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({version: '2.0.0', installChannel: 'flatpak'}))

		vi.doUnmock('@main/installChannel')
		vi.doUnmock('electron')
		vi.doUnmock('electron-updater')
		vi.resetModules()
	})

	it('leaves the updater dev override off outside Flatpak', () => {
		registerUpdaterHandlers(makeWindow(), noQuitGate)
		expect(vi.mocked(autoUpdater).forceDevUpdateConfig).not.toBe(true)
	})

	// electron-updater deletes and replaces the file $APPIMAGE names.
	it.each([
		['tarball', undefined],
		['flatpak', undefined],
		['appimage', '/opt/Some.AppImage']
	] as const)('leaves electron-updater only our own $APPIMAGE: %s', (channel, expected) => {
		vi.mocked(detectInstallChannel).mockReturnValueOnce(channel)
		vi.stubEnv('APPIMAGE', '/opt/Some.AppImage')
		try {
			registerUpdaterHandlers(makeWindow(), noQuitGate)
			expect(process.env.APPIMAGE).toBe(expected)
		} finally {
			vi.unstubAllEnvs()
			vi.mocked(autoUpdater).forceDevUpdateConfig = false
		}
	})

	it('reads releases from GitHub by default', () => {
		registerUpdaterHandlers(makeWindow(), noQuitGate)
		expect(autoUpdater.setFeedURL).toHaveBeenCalledWith({provider: 'github', owner: 'MFayizE', repo: 'Creelbox', channel: 'latest'})
	})

	it('reads releases from a loopback CREELBOX_UPDATE_FEED_URL', () => {
		vi.stubEnv('CREELBOX_UPDATE_FEED_URL', 'http://127.0.0.1:8765/')
		try {
			registerUpdaterHandlers(makeWindow(), noQuitGate)
			expect(autoUpdater.setFeedURL).toHaveBeenCalledWith({provider: 'generic', url: 'http://127.0.0.1:8765/', channel: 'latest'})
		} finally {
			vi.unstubAllEnvs()
		}
	})

	it('ignores a non-loopback CREELBOX_UPDATE_FEED_URL and logs the rejection without the URL', () => {
		// A rejected value may carry credentials; it must not reach the log.
		vi.stubEnv('CREELBOX_UPDATE_FEED_URL', 'https://user:s3cret@example.com/feed/')
		const warn = vi.spyOn(log, 'warn').mockImplementation(() => {})
		try {
			registerUpdaterHandlers(makeWindow(), noQuitGate)
			expect(autoUpdater.setFeedURL).toHaveBeenCalledWith({provider: 'github', owner: 'MFayizE', repo: 'Creelbox', channel: 'latest'})
			expect(warn).toHaveBeenCalledWith(expect.stringContaining('CREELBOX_UPDATE_FEED_URL'))
			expect(JSON.stringify(warn.mock.calls)).not.toContain('s3cret')
		} finally {
			warn.mockRestore()
			vi.unstubAllEnvs()
		}
	})

	it('does not send IPC if window is destroyed', async () => {
		const handlers = captureUpdaterHandlers()
		const win = makeWindow(true)
		registerUpdaterHandlers(win, noQuitGate)

		await fireUpdateAvailable(handlers, {version: '2.0.0'})

		expect(win.webContents.send).not.toHaveBeenCalled()
	})

	it('saves the queue, then calls quitAndInstall when update-downloaded fires', async () => {
		const handlers = captureUpdaterHandlers()
		let saved: () => void = () => undefined
		const quitGate = {prepareForExit: vi.fn(() => new Promise<void>(resolve => (saved = resolve)))}
		registerUpdaterHandlers(makeWindow(), quitGate)

		handlers['update-downloaded']!()
		await vi.advanceTimersByTimeAsync(0)
		expect(quitGate.prepareForExit).toHaveBeenCalledOnce()
		expect(autoUpdater.quitAndInstall).not.toHaveBeenCalled()

		saved()
		await vi.advanceTimersByTimeAsync(0)
		expect(autoUpdater.quitAndInstall).toHaveBeenCalledWith(false, true)
	})

	it('restarts on this version when the install fails after the queue was saved', async () => {
		const handlers = captureUpdaterHandlers()
		registerUpdaterHandlers(makeWindow(), noQuitGate)

		handlers['update-downloaded']!()
		await vi.advanceTimersByTimeAsync(0)
		expect(autoUpdater.quitAndInstall).toHaveBeenCalledOnce()
		handlers.error!(new Error('signature mismatch'))

		// Its downloads are stopped and its services gone, so the app must not stay open.
		expect(app.relaunch).toHaveBeenCalledOnce()
		expect(app.quit).toHaveBeenCalledOnce()
	})

	it('restarts nothing on an updater error before any install began', () => {
		const handlers = captureUpdaterHandlers()
		registerUpdaterHandlers(makeWindow(), noQuitGate)

		handlers.error!(new Error('network failure'))

		expect(app.relaunch).not.toHaveBeenCalled()
		expect(app.quit).not.toHaveBeenCalled()
	})

	it('logs errors silently when error fires', () => {
		const handlers = captureUpdaterHandlers()
		registerUpdaterHandlers(makeWindow(), noQuitGate)

		const err = new Error('network failure')
		handlers.error!(err)

		expect(log.error).toHaveBeenCalledWith('[updater]', 'network failure')
	})

	it('registers updater:install IPC handler', () => {
		const ipcHandlerNames: string[] = []
		vi.mocked(ipcMain.handle).mockImplementation((name: string, _fn: any) => {
			ipcHandlerNames.push(name)
		})
		registerUpdaterHandlers(makeWindow(), noQuitGate)
		expect(ipcHandlerNames).toContain(IPC_CHANNELS.updaterInstall)
	})

	it('updater:install handler calls downloadUpdate()', async () => {
		let installHandler: ((event?: unknown) => Promise<unknown>) | null = null
		vi.mocked(ipcMain.handle).mockImplementation((name: string, fn: any) => {
			if (name === IPC_CHANNELS.updaterInstall) installHandler = fn
		})
		captureUpdaterHandlers()
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)

		expect(installHandler).not.toBeNull()
		void installHandler!(trustedEventFor(win))
		await Promise.resolve()
		expect(autoUpdater.downloadUpdate).toHaveBeenCalledOnce()
	})

	it('updater:install resolves with ok:true when update-downloaded fires', async () => {
		let installHandler: ((event?: unknown) => Promise<unknown>) | null = null
		vi.mocked(ipcMain.handle).mockImplementation((name: string, fn: any) => {
			if (name === IPC_CHANNELS.updaterInstall) installHandler = fn
		})
		const handlers = captureUpdaterHandlers()
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)

		const promise = installHandler!(trustedEventFor(win))
		handlers['update-downloaded']!()
		await expect(promise).resolves.toEqual({ok: true})
	})

	it('updater:install resolves with ok:false when error fires mid-download', async () => {
		let installHandler: ((event?: unknown) => Promise<unknown>) | null = null
		vi.mocked(ipcMain.handle).mockImplementation((name: string, fn: any) => {
			if (name === IPC_CHANNELS.updaterInstall) installHandler = fn
		})
		const handlers = captureUpdaterHandlers()
		vi.spyOn(console, 'error').mockImplementation(() => undefined)
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)

		const promise = installHandler!(trustedEventFor(win))
		handlers.error!(new Error('checksum mismatch'))
		await expect(promise).resolves.toEqual({ok: false, error: 'checksum mismatch'})
	})

	it('updater:install resolves with ok:false when downloadUpdate rejects', async () => {
		let installHandler: ((event?: unknown) => Promise<unknown>) | null = null
		vi.mocked(ipcMain.handle).mockImplementation((name: string, fn: any) => {
			if (name === IPC_CHANNELS.updaterInstall) installHandler = fn
		})
		captureUpdaterHandlers()
		vi.mocked(autoUpdater.downloadUpdate).mockRejectedValueOnce(new Error('no network'))
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)

		await expect(installHandler!(trustedEventFor(win))).resolves.toEqual({ok: false, error: 'no network'})
	})

	it('updater:install rejects with ok:false on non-installable channels', async () => {
		for (const channel of ['scoop', 'portable', 'flatpak', 'tarball'] as const) {
			vi.resetModules()
			vi.doMock('@main/installChannel', () => ({detectInstallChannel: vi.fn().mockReturnValue(channel)}))
			vi.doMock('electron', () => ({app: {getVersion: vi.fn().mockReturnValue('1.0.0'), getName: vi.fn().mockReturnValue('creelbox')}, ipcMain: {handle: vi.fn(), removeHandler: vi.fn()}}))
			vi.doMock('electron-updater', () => {
				const au = {autoDownload: true, autoInstallOnAppQuit: true, on: vi.fn(), removeAllListeners: vi.fn(), setFeedURL: vi.fn(), checkForUpdates: vi.fn().mockResolvedValue(undefined), downloadUpdate: vi.fn().mockResolvedValue(undefined), quitAndInstall: vi.fn()}
				return {default: {autoUpdater: au}, autoUpdater: au}
			})
			const {registerUpdaterHandlers: register} = await import('@main/ipc/registerUpdaterHandlers.js')
			const {setTrustedIpcSender: setScopedTrusted} = await import('@main/ipc/utils.js')
			const {autoUpdater: scopedAutoUpdater} = await import('electron-updater')
			const {ipcMain: scopedIpcMain} = await import('electron')

			let installHandler: ((event?: unknown) => Promise<unknown>) | null = null
			vi.mocked(scopedIpcMain.handle).mockImplementation((name: string, fn: any) => {
				if (name === IPC_CHANNELS.updaterInstall) installHandler = fn
			})
			const win = makeWindow()
			setScopedTrusted(win.webContents)
			register(win, noQuitGate)

			const result = await installHandler!(trustedEventFor(win))
			expect(result).toMatchObject({ok: false})
			expect(scopedAutoUpdater.downloadUpdate).not.toHaveBeenCalled()

			vi.doUnmock('@main/installChannel')
			vi.doUnmock('electron')
			vi.doUnmock('electron-updater')
		}
		vi.resetModules()
	})

	describe('direct install on a Mac with Homebrew', () => {
		beforeEach(() => {
			Object.defineProperty(process, 'platform', {value: 'darwin', configurable: true})
		})

		async function announceUpdate(): Promise<{install: () => Promise<unknown>; win: Electron.BrowserWindow}> {
			let installHandler: ((event?: unknown) => Promise<unknown>) | null = null
			vi.mocked(ipcMain.handle).mockImplementation((name: string, fn: any) => {
				if (name === IPC_CHANNELS.updaterInstall) installHandler = fn
			})
			const handlers = captureUpdaterHandlers()
			const win = makeWindow()
			registerUpdaterHandlers(win, noQuitGate)
			await fireUpdateAvailable(handlers, {version: '2.0.0'})
			return {install: () => installHandler!(trustedEventFor(win)), win}
		}

		it('tells the renderer Homebrew is available, so it can offer the switch', async () => {
			vi.mocked(canMoveUnderHomebrew).mockResolvedValueOnce(true)
			const {win} = await announceUpdate()

			expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({installChannel: 'direct', homebrewAvailable: true}))
		})

		it('tells the renderer Homebrew is not available when brew is missing', async () => {
			const {win} = await announceUpdate()

			expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({installChannel: 'direct', homebrewAvailable: false}))
		})

		it('updater:install force-installs the cask through Homebrew, then relaunches', async () => {
			vi.mocked(canMoveUnderHomebrew).mockResolvedValueOnce(true)
			const {install} = await announceUpdate()

			await expect(install()).resolves.toEqual({ok: true})

			// The announced version rides along so main can refuse to relaunch into an
			// older cask when Homebrew's tap lags the release.
			expect(installCreelboxWithHomebrew).toHaveBeenCalledExactlyOnceWith('2.0.0')
			// The queue is saved before the relaunch is armed, so the quit that
			// follows never asks: a declined quit would leave the relaunch armed.
			expect(noQuitGate.prepareForExit).toHaveBeenCalledOnce()
			expect(noQuitGate.prepareForExit.mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(app.relaunch).mock.invocationCallOrder[0])
			expect(app.relaunch).toHaveBeenCalledOnce()
			// quit(), not exit(): exit() skips the quit gate's pass and the will-quit holds.
			expect(app.quit).toHaveBeenCalledOnce()
			expect(app.exit).not.toHaveBeenCalled()
			expect(autoUpdater.downloadUpdate).not.toHaveBeenCalled()
		})

		it('updater:install reports a failed brew install and keeps the app running', async () => {
			vi.mocked(canMoveUnderHomebrew).mockResolvedValueOnce(true)
			vi.mocked(installCreelboxWithHomebrew).mockRejectedValueOnce(new Error('Error: Cask creelbox exited with 1'))
			const {install} = await announceUpdate()

			await expect(install()).resolves.toEqual({ok: false, error: 'Error: Cask creelbox exited with 1'})

			expect(app.relaunch).not.toHaveBeenCalled()
			expect(app.quit).not.toHaveBeenCalled()
		})

		// Betas are never published to Homebrew (the cask is stable-only), so the
		// force-install would downgrade a beta user to the previous stable release.
		it('does not offer the Homebrew switch to a prerelease build', async () => {
			vi.mocked(app.getVersion).mockReturnValue('1.1.0-beta.2')
			try {
				vi.mocked(canMoveUnderHomebrew).mockResolvedValue(true)
				const {install, win} = await announceUpdate()

				expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({installChannel: 'direct', homebrewAvailable: false}))
				await expect(install()).resolves.toEqual({ok: false, error: 'Move Creelbox to Applications to enable one-click in-app updates.'})
				expect(autoUpdater.downloadUpdate).not.toHaveBeenCalled()
				expect(installCreelboxWithHomebrew).not.toHaveBeenCalled()
			} finally {
				vi.mocked(app.getVersion).mockReturnValue('1.0.0')
				vi.mocked(canMoveUnderHomebrew).mockResolvedValue(false)
			}
		})

		it('updater:install refuses to run electron-updater when neither MacSelfUpdater nor Homebrew is available', async () => {
			const {install} = await announceUpdate()

			await expect(install()).resolves.toEqual({ok: false, error: 'Move Creelbox to Applications to enable one-click in-app updates.'})
			expect(autoUpdater.downloadUpdate).not.toHaveBeenCalled()
			expect(installCreelboxWithHomebrew).not.toHaveBeenCalled()
		})
	})

	describe('homebrew channel', () => {
		async function registerForHomebrew(upgrade: () => Promise<void>) {
			vi.resetModules()
			vi.doMock('@main/installChannel', () => ({detectInstallChannel: vi.fn().mockReturnValue('homebrew')}))
			vi.doMock('electron', () => ({app: {getVersion: vi.fn().mockReturnValue('1.0.0'), getName: vi.fn().mockReturnValue('creelbox'), relaunch: vi.fn(), quit: vi.fn(), exit: vi.fn()}, ipcMain: {handle: vi.fn(), removeHandler: vi.fn()}}))
			vi.doMock('electron-updater', () => {
				const au = {autoDownload: true, autoInstallOnAppQuit: true, on: vi.fn(), removeAllListeners: vi.fn(), setFeedURL: vi.fn(), checkForUpdates: vi.fn().mockResolvedValue(undefined), downloadUpdate: vi.fn().mockResolvedValue(undefined), quitAndInstall: vi.fn()}
				return {default: {autoUpdater: au}, autoUpdater: au}
			})
			const upgradeCreelboxWithHomebrew = vi.fn(upgrade)
			vi.doMock('@main/services/binary/HomebrewRepair.js', () => ({upgradeCreelboxWithHomebrew, canMoveUnderHomebrew: vi.fn().mockResolvedValue(false), installCreelboxWithHomebrew: vi.fn()}))
			const {registerUpdaterHandlers: register} = await import('@main/ipc/registerUpdaterHandlers.js')
			const {setTrustedIpcSender: setScopedTrusted} = await import('@main/ipc/utils.js')
			const {autoUpdater: scopedAutoUpdater} = await import('electron-updater')
			const {app: scopedApp, ipcMain: scopedIpcMain} = await import('electron')

			let installHandler: ((event?: unknown) => Promise<unknown>) | null = null
			vi.mocked(scopedIpcMain.handle).mockImplementation((name: string, fn: any) => {
				if (name === IPC_CHANNELS.updaterInstall) installHandler = fn
			})
			const handlers: HandlerMap = {}
			vi.mocked(scopedAutoUpdater.on).mockImplementation((event: string, fn: any) => {
				handlers[event as EventName] = fn
				return scopedAutoUpdater
			})
			const win = makeWindow()
			setScopedTrusted(win.webContents)
			register(win, noQuitGate)
			// The banner only exists once an update was announced; install acts on that version.
			await fireUpdateAvailable(handlers, {version: '2.0.0'})
			return {install: () => installHandler!(trustedEventFor(win)), upgradeCreelboxWithHomebrew, scopedApp, scopedAutoUpdater}
		}

		afterEach(() => {
			vi.doUnmock('@main/installChannel')
			vi.doUnmock('electron')
			vi.doUnmock('electron-updater')
			vi.doUnmock('@main/services/binary/HomebrewRepair.js')
			vi.resetModules()
		})

		it('updater:install upgrades through Homebrew, then relaunches into the new bundle', async () => {
			const {install, upgradeCreelboxWithHomebrew, scopedApp, scopedAutoUpdater} = await registerForHomebrew(async () => undefined)

			await expect(install()).resolves.toEqual({ok: true})

			expect(upgradeCreelboxWithHomebrew).toHaveBeenCalledExactlyOnceWith('2.0.0')
			expect(scopedApp.relaunch).toHaveBeenCalledOnce()
			expect(scopedApp.quit).toHaveBeenCalledOnce()
			expect(scopedApp.exit).not.toHaveBeenCalled()
			expect(scopedAutoUpdater.downloadUpdate).not.toHaveBeenCalled()
		})

		it('updater:install reports the failure and stays running when the upgrade fails', async () => {
			const {install, scopedApp} = await registerForHomebrew(async () => {
				throw new Error('Homebrew was not found.')
			})

			await expect(install()).resolves.toEqual({ok: false, error: 'Homebrew was not found.'})

			expect(scopedApp.relaunch).not.toHaveBeenCalled()
			expect(scopedApp.quit).not.toHaveBeenCalled()
		})

		// With running downloads quit() cancels them asynchronously and the app lives
		// on for a moment; the renderer re-enables the button the instant the IPC
		// resolves, so a clearing guard would let a second brew start mid-shutdown.
		it('updater:install stays refused after a successful upgrade, while the app shuts down', async () => {
			const {install, upgradeCreelboxWithHomebrew} = await registerForHomebrew(async () => undefined)

			await expect(install()).resolves.toEqual({ok: true})
			await expect(install()).resolves.toMatchObject({ok: false})

			expect(upgradeCreelboxWithHomebrew).toHaveBeenCalledOnce()
		})

		it('updater:install allows a retry after a failed upgrade', async () => {
			let attempts = 0
			const {install, upgradeCreelboxWithHomebrew} = await registerForHomebrew(async () => {
				if (attempts++ === 0) throw new Error('Homebrew has 0.5.2 but 2.0.0 was announced.')
			})

			await expect(install()).resolves.toMatchObject({ok: false})
			await expect(install()).resolves.toEqual({ok: true})

			expect(upgradeCreelboxWithHomebrew).toHaveBeenCalledTimes(2)
		})

		it('updater:install ignores a second invoke while an upgrade is already running', async () => {
			const {promise: gate, resolve: release} = Promise.withResolvers<void>()
			const {install, upgradeCreelboxWithHomebrew} = await registerForHomebrew(() => gate)

			const first = install()
			await expect(install()).resolves.toMatchObject({ok: false})
			release()
			await expect(first).resolves.toEqual({ok: true})

			expect(upgradeCreelboxWithHomebrew).toHaveBeenCalledOnce()
		})
	})

	it('calls checkForUpdates after 5 second delay', () => {
		captureUpdaterHandlers()
		registerUpdaterHandlers(makeWindow(), noQuitGate)

		expect(autoUpdater.checkForUpdates).not.toHaveBeenCalled()
		vi.advanceTimersByTime(5_001)
		expect(autoUpdater.checkForUpdates).toHaveBeenCalledOnce()
	})

	it('does not call checkForUpdates before 5 seconds', () => {
		captureUpdaterHandlers()
		registerUpdaterHandlers(makeWindow(), noQuitGate)

		vi.advanceTimersByTime(4_999)
		expect(autoUpdater.checkForUpdates).not.toHaveBeenCalled()
	})

	it('includes currentVersion from app.getVersion()', async () => {
		vi.mocked(app.getVersion).mockReturnValue('0.5.3')
		const handlers = captureUpdaterHandlers()
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)

		await fireUpdateAvailable(handlers, {version: '1.0.0'})

		expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({currentVersion: '0.5.3'}))
	})

	// A session left in the tray, or one that launched offline, must still hear
	// about a release: the check repeats, and each version is announced once.
	it('checks again on an interval after the first check', () => {
		captureUpdaterHandlers()
		registerUpdaterHandlers(makeWindow(), noQuitGate)

		vi.advanceTimersByTime(5_000)
		expect(autoUpdater.checkForUpdates).toHaveBeenCalledTimes(1)
		vi.advanceTimersByTime(UPDATE_RECHECK_INTERVAL_MS)
		expect(autoUpdater.checkForUpdates).toHaveBeenCalledTimes(2)
		vi.advanceTimersByTime(UPDATE_RECHECK_INTERVAL_MS)
		expect(autoUpdater.checkForUpdates).toHaveBeenCalledTimes(3)
	})

	// electron-updater reports a failed check on the same `error` event as a
	// failed download: a re-check mid-download could settle the install as failed
	// while the download carries on and restarts the app anyway.
	it('skips the periodic check while an install is downloading, and resumes after it fails', async () => {
		let installHandler: ((event?: unknown) => Promise<unknown>) | null = null
		vi.mocked(ipcMain.handle).mockImplementation((name: string, fn: any) => {
			if (name === IPC_CHANNELS.updaterInstall) installHandler = fn
		})
		const handlers = captureUpdaterHandlers()
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)
		vi.advanceTimersByTime(5_000)
		expect(autoUpdater.checkForUpdates).toHaveBeenCalledTimes(1)

		const install = installHandler!(trustedEventFor(win))
		vi.advanceTimersByTime(UPDATE_RECHECK_INTERVAL_MS)
		expect(autoUpdater.checkForUpdates).toHaveBeenCalledTimes(1)

		handlers.error!(new Error('download interrupted'))
		await expect(install).resolves.toEqual({ok: false, error: 'download interrupted'})
		vi.advanceTimersByTime(UPDATE_RECHECK_INTERVAL_MS)
		expect(autoUpdater.checkForUpdates).toHaveBeenCalledTimes(2)
	})

	it('announces a version once, so a dismissed banner stays dismissed until a newer release', async () => {
		const handlers = captureUpdaterHandlers()
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)

		await fireUpdateAvailable(handlers, {version: '2.0.0'})
		await fireUpdateAvailable(handlers, {version: '2.0.0'})
		expect(win.webContents.send).toHaveBeenCalledTimes(1)

		await fireUpdateAvailable(handlers, {version: '2.1.0'})
		expect(win.webContents.send).toHaveBeenCalledTimes(2)
		expect(win.webContents.send).toHaveBeenLastCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({version: '2.1.0'}))
	})
})

describe('tarball install', () => {
	beforeEach(() => {
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.doUnmock('@main/installChannel')
		vi.doUnmock('electron')
		vi.doUnmock('electron-updater')
		vi.resetModules()
		vi.useRealTimers()
	})

	async function registerTarball(isPackaged: boolean) {
		vi.resetModules()
		vi.doMock('@main/installChannel', () => ({detectInstallChannel: vi.fn().mockReturnValue('tarball')}))
		vi.doMock('electron', () => ({app: {isPackaged, getVersion: vi.fn().mockReturnValue('1.0.0'), getName: vi.fn().mockReturnValue('creelbox')}, ipcMain: {handle: vi.fn(), removeHandler: vi.fn()}}))
		vi.doMock('electron-updater', () => {
			const au = {autoDownload: true, autoInstallOnAppQuit: true, forceDevUpdateConfig: false, on: vi.fn(), removeAllListeners: vi.fn(), setFeedURL: vi.fn(), checkForUpdates: vi.fn().mockResolvedValue(undefined), downloadUpdate: vi.fn().mockResolvedValue(undefined), quitAndInstall: vi.fn()}
			return {default: {autoUpdater: au}, autoUpdater: au}
		})
		const {registerUpdaterHandlers: register} = await import('@main/ipc/registerUpdaterHandlers.js')
		const {autoUpdater: scopedAutoUpdater} = await import('electron-updater')
		const handlers: HandlerMap = {}
		vi.mocked(scopedAutoUpdater.on).mockImplementation((event: string, fn: any) => {
			handlers[event as EventName] = fn
			return scopedAutoUpdater
		})
		const win = makeWindow()
		register(win, noQuitGate)
		return {win, handlers, autoUpdater: scopedAutoUpdater}
	}

	// electron-updater only checks inside an AppImage ($APPIMAGE set); the
	// tarball has none, so it takes the same check-only override as Flatpak.
	it('checks for updates in a packaged tarball build and reports them with the tarball channel', async () => {
		const {win, handlers, autoUpdater: au} = await registerTarball(true)
		vi.advanceTimersByTime(5_000)
		await fireUpdateAvailable(handlers, {version: '2.0.0'})

		expect(au.forceDevUpdateConfig).toBe(true)
		expect(au.checkForUpdates).toHaveBeenCalledOnce()
		expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({version: '2.0.0', installChannel: 'tarball'}))
	})

	// An unpackaged Linux run (dev server, `electron-vite preview`) also has no
	// $APPIMAGE; the override would skip electron-updater's "not packaged" guard.
	it('leaves the override off in an unpackaged run', async () => {
		const {autoUpdater: au} = await registerTarball(false)
		expect(au.forceDevUpdateConfig).toBe(false)
	})
})

describe('progress, manual check, and macOS self-update', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		vi.useFakeTimers()
	})

	afterEach(() => {
		vi.useRealTimers()
		vi.restoreAllMocks()
	})

	it('forwards download-progress events throttled to the renderer', () => {
		const handlers = captureUpdaterHandlers()
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)

		vi.setSystemTime(10_000)
		handlers['download-progress']!({percent: 42.6, bytesPerSecond: 120_000, transferred: 426, total: 1000})
		expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterProgress, {percent: 42.6, bytesPerSecond: 120_000, transferred: 426, total: 1000})

		// Throttled within 100ms
		vi.setSystemTime(10_050)
		handlers['download-progress']!({percent: 50, bytesPerSecond: 120_000, transferred: 500, total: 1000})
		expect(vi.mocked(win.webContents.send).mock.calls.filter(([ch]) => ch === IPC_CHANNELS.updaterProgress)).toHaveLength(1)
	})

	it('manual updater:check resets notifiedVersion so a dismissed update re-announces', async () => {
		const registered: Record<string, (event?: unknown) => Promise<unknown>> = {}
		vi.mocked(ipcMain.handle).mockImplementation((name: string, fn: any) => {
			registered[name] = fn
		})
		const handlers = captureUpdaterHandlers()
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)

		await fireUpdateAvailable(handlers, {version: '2.0.0'})
		expect(vi.mocked(win.webContents.send).mock.calls.filter(([ch]) => ch === IPC_CHANNELS.updaterAvailable)).toHaveLength(1)

		vi.mocked(autoUpdater.checkForUpdates).mockImplementationOnce(async () => {
			await fireUpdateAvailable(handlers, {version: '2.0.0'})
			return null
		})

		const nextState = await registered[IPC_CHANNELS.updaterCheck](trustedEventFor(win))
		expect(nextState).toEqual({kind: 'available', info: expect.objectContaining({version: '2.0.0'})})
		expect(vi.mocked(win.webContents.send).mock.calls.filter(([ch]) => ch === IPC_CHANNELS.updaterAvailable)).toHaveLength(2)
	})

	it('runs MacSelfUpdater on darwin direct installs when macSelfUpdateAvailable is true', async () => {
		const origPlatform = process.platform
		Object.defineProperty(process, 'platform', {value: 'darwin', configurable: true})
		vi.mocked(canSelfUpdateMacBundle).mockResolvedValueOnce(true)
		try {
			const registered: Record<string, (event?: unknown) => Promise<unknown>> = {}
			vi.mocked(ipcMain.handle).mockImplementation((name: string, fn: any) => {
				registered[name] = fn
			})
			const handlers = captureUpdaterHandlers()
			const win = makeWindow()
			registerUpdaterHandlers(win, noQuitGate)

			await fireUpdateAvailable(handlers, {version: '2.0.0', files: [{url: 'Creelbox-mac-arm64.zip', sha512: 'abc'}]})
			expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({macSelfUpdateAvailable: true}))

			await expect(registered[IPC_CHANNELS.updaterInstall](trustedEventFor(win))).resolves.toEqual({ok: true})
			expect(installMacZipUpdate).toHaveBeenCalledOnce()
			expect(noQuitGate.prepareForExit).toHaveBeenCalledOnce()
			expect(app.relaunch).toHaveBeenCalledOnce()
			expect(app.quit).toHaveBeenCalledOnce()
		} finally {
			Object.defineProperty(process, 'platform', {value: origPlatform, configurable: true})
		}
	})

	it('updater:check waits for an async update-available announcement and never emits upToDate (M-045)', async () => {
		let resolveProbe: (value: boolean) => void = () => undefined
		let probeCalled = false
		vi.mocked(canSelfUpdateMacBundle).mockImplementationOnce(() => {
			probeCalled = true
			return new Promise<boolean>(resolve => {
				resolveProbe = resolve
			})
		})
		const registered: Record<string, (event?: unknown) => Promise<unknown>> = {}
		vi.mocked(ipcMain.handle).mockImplementation((name: string, fn: any) => {
			registered[name] = fn
		})
		const handlers = captureUpdaterHandlers()
		const win = makeWindow()
		registerUpdaterHandlers(win, noQuitGate)

		vi.mocked(autoUpdater.checkForUpdates).mockImplementationOnce(async () => {
			handlers['update-available']!({version: '9.9.9'})
			return undefined as never
		})

		const checkPromise = registered[IPC_CHANNELS.updaterCheck](trustedEventFor(win))
		await vi.waitFor(() => expect(probeCalled).toBe(true))
		resolveProbe(false)
		const nextState = await checkPromise
		expect(nextState).toEqual({kind: 'available', info: expect.objectContaining({version: '9.9.9'})})
		const sentStatuses = vi
			.mocked(win.webContents.send)
			.mock.calls.filter(([ch]) => ch === IPC_CHANNELS.updaterStatusChanged)
			.map(([, s]) => (s as {kind: string}).kind)
		expect(sentStatuses).not.toContain('upToDate')
	})

	it('reports appImageSelfUpdateAvailable: false and refuses install without prepareForExit when AppImage is read-only (M-205)', async () => {
		vi.mocked(detectInstallChannel).mockReturnValueOnce('appimage')
		vi.mocked(canSelfUpdateAppImage).mockResolvedValueOnce(false)
		vi.stubEnv('APPIMAGE', '/opt/Creelbox-linux-x64.AppImage')
		try {
			const registered: Record<string, (event?: unknown) => Promise<unknown>> = {}
			vi.mocked(ipcMain.handle).mockImplementation((name: string, fn: any) => {
				registered[name] = fn
			})
			const handlers = captureUpdaterHandlers()
			const win = makeWindow()
			registerUpdaterHandlers(win, noQuitGate)

			await fireUpdateAvailable(handlers, {version: '2.0.0'})
			expect(win.webContents.send).toHaveBeenCalledWith(IPC_CHANNELS.updaterAvailable, expect.objectContaining({installChannel: 'appimage', appImageSelfUpdateAvailable: false}))

			await expect(registered[IPC_CHANNELS.updaterInstall](trustedEventFor(win))).resolves.toEqual({ok: false, error: expect.stringMatching(/read-only/i)})
			expect(autoUpdater.downloadUpdate).not.toHaveBeenCalled()
			expect(noQuitGate.prepareForExit).not.toHaveBeenCalled()
		} finally {
			vi.unstubAllEnvs()
		}
	})

	it('relaunches using APPIMAGE path when AppImage install fails after prepareForExit (M-205)', async () => {
		vi.mocked(detectInstallChannel).mockReturnValueOnce('appimage')
		vi.stubEnv('APPIMAGE', '/home/u/.local/share/creelbox/Creelbox-linux-x64.AppImage')
		try {
			const handlers = captureUpdaterHandlers()
			registerUpdaterHandlers(makeWindow(), noQuitGate)

			handlers['update-downloaded']!()
			await vi.advanceTimersByTimeAsync(0)
			handlers.error!(new Error('EACCES'))

			expect(app.relaunch).toHaveBeenCalledWith({execPath: '/home/u/.local/share/creelbox/Creelbox-linux-x64.AppImage'})
			expect(app.quit).toHaveBeenCalledOnce()
		} finally {
			vi.unstubAllEnvs()
		}
	})
})
