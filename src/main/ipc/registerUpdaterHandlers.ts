import {app, type BrowserWindow} from 'electron'
import {handleRaw} from './utils.js'
import electronUpdater from 'electron-updater'

const {autoUpdater} = electronUpdater
import log from 'electron-log/main.js'
import {IPC_CHANNELS} from '@shared/ipc.js'
import {detectInstallChannel} from '@main/installChannel.js'
import {resolveUpdateFeed} from '@main/updateFeed.js'
import {canMoveUnderHomebrew, installCreelboxWithHomebrew, upgradeCreelboxWithHomebrew} from '@main/services/binary/HomebrewRepair.js'
import {canSelfUpdateAppImage} from '@main/services/updater/appImageWritable.js'
import {canSelfUpdateMacBundle, installMacZipUpdate} from '@main/services/updater/MacSelfUpdater.js'
import type {InstallChannel, UpdateAvailablePayload, UpdateInstallResult} from '@shared/types.js'
import type {UpdateCheckStatus, UpdateProgressPayload} from '@shared/updaterTypes.js'
import type {QuitGate} from '@main/quitGate.js'

// Channels where the in-app installer should not run — either because an
// external package manager owns updates (scoop/flatpak), because the
// install layout can't accept an NSIS overwrite (portable), or because
// electron-updater is inactive there (tarball). Where a check still runs, the
// renderer gets a banner with a command or download link instead. Homebrew is
// handled separately: the app runs `brew upgrade` itself, then relaunches.
const NON_INSTALLABLE: ReadonlySet<InstallChannel> = new Set(['scoop', 'portable', 'flatpak', 'tarball'])
const PROGRESS_THROTTLE_MS = 100

// The tray keeps a session alive for days, and a launch can be offline: the
// check repeats so every running install hears about a release.
export const UPDATE_RECHECK_INTERVAL_MS = 6 * 60 * 60 * 1000
const FIRST_CHECK_DELAY_MS = 5_000

// Map the running version's semver prerelease tag to an electron-updater
// release channel. Stable versions follow `latest` and must never see beta
// releases; prerelease builds follow their own channel so a v0.3.1-beta.3
// install upgrades along beta.yml, not latest.yml.
function resolveUpdateChannel(version: string): {channel: string; allowPrerelease: boolean} {
	const dashIdx = version.indexOf('-')
	if (dashIdx === -1) return {channel: 'latest', allowPrerelease: false}
	const tag = version
		.slice(dashIdx + 1)
		.split('.', 1)[0]
		.toLowerCase()
	if (tag === 'beta' || tag === 'alpha' || tag === 'rc') {
		return {channel: tag, allowPrerelease: true}
	}
	return {channel: 'latest', allowPrerelease: false}
}

export function registerUpdaterHandlers(mainWindow: BrowserWindow, quitGate: Pick<QuitGate, 'prepareForExit'>): void {
	const installChannel = detectInstallChannel(app.getName())

	// electron-updater deletes and replaces whatever file $APPIMAGE names. Outside
	// our own AppImage it is inherited from another program, so it must not see it.
	if (installChannel !== 'appimage') delete process.env.APPIMAGE

	// On Linux electron-updater only checks inside an AppImage ($APPIMAGE set);
	// forceDevUpdateConfig is its one switch past that gate. Flatpak (updated from
	// Creelbox's own Flatpak repo) and the tarball still need the banner to hear of
	// a release, and only the check runs: both are NON_INSTALLABLE, so nothing is
	// ever downloaded. The switch also skips the "not packaged" guard, and an
	// unpackaged Linux run (dev, `electron-vite preview`) reads as the tarball,
	// so the tarball takes it only in a packaged build.
	if (installChannel === 'flatpak' || (installChannel === 'tarball' && app.isPackaged)) autoUpdater.forceDevUpdateConfig = true

	// Portable and scoop targets ship a portable .exe that extracts to %TEMP% —
	// app-update.yml is absent from that extracted bundle, causing ENOENT when
	// electron-updater tries to read the feed. setFeedURL is authoritative and
	// overrides the missing file on all targets (no-op cost on NSIS/DMG/AppImage).
	// The channel must match the running version's semver tag so a beta install
	// queries beta.yml (not latest.yml — which 404s on prerelease releases).
	const {channel, allowPrerelease} = resolveUpdateChannel(app.getVersion())
	const resolvedFeed = resolveUpdateFeed(process.env, channel)
	if (resolvedFeed.kind === 'override') log.warn('[updater] reading releases from CREELBOX_UPDATE_FEED_URL', resolvedFeed.feed)
	if (resolvedFeed.kind === 'rejected') log.warn('[updater] ignoring CREELBOX_UPDATE_FEED_URL: only loopback http(s) URLs without credentials are allowed')
	autoUpdater.setFeedURL(resolvedFeed.feed)
	autoUpdater.channel = channel
	autoUpdater.allowDowngrade = false // channel setter silently sets allowDowngrade=true; override it
	autoUpdater.allowPrerelease = allowPrerelease

	autoUpdater.autoDownload = false
	autoUpdater.autoInstallOnAppQuit = false

	autoUpdater.removeAllListeners('update-available')
	autoUpdater.removeAllListeners('update-not-available')
	autoUpdater.removeAllListeners('download-progress')
	autoUpdater.removeAllListeners('update-downloaded')
	autoUpdater.removeAllListeners('error')

	// Track the install request so an `error` event can resolve the in-flight
	// IPC call instead of leaving the renderer spinner hanging forever.
	let pendingInstall: ((result: UpdateInstallResult) => void) | null = null

	// Decided by the main process, never by the renderer: only a stable direct
	// install in /Applications with brew on the Mac may be moved under Homebrew,
	// while any writable `.app` direct macOS install can self-replace in-app.
	let homebrewOnMac = false
	let macSelfUpdateAvailable = false
	let appImageSelfUpdateAvailable = true
	let announcedVersion = ''
	let announcedUpdateInfo: unknown = null
	let notifiedVersion = ''
	let checkStatus: UpdateCheckStatus = {kind: 'idle'}
	let lastProgressSentAt = 0
	let sawUpdateAvailable = false
	let pendingAnnouncement: Promise<void> | null = null

	function sendStatusChanged(next: UpdateCheckStatus): void {
		checkStatus = next
		if (mainWindow.isDestroyed()) return
		mainWindow.webContents.send(IPC_CHANNELS.updaterStatusChanged, next)
	}

	function sendProgress(progress: UpdateProgressPayload, force = false): void {
		const now = Date.now()
		if (!force && now - lastProgressSentAt < PROGRESS_THROTTLE_MS) return
		lastProgressSentAt = now
		if (mainWindow.isDestroyed()) return
		mainWindow.webContents.send(IPC_CHANNELS.updaterProgress, progress)
	}

	async function announceUpdate(info: unknown): Promise<void> {
		announcedUpdateInfo = info
		const version = typeof info === 'object' && info !== null && 'version' in info && typeof info.version === 'string' ? info.version : ''
		if (!version || version === notifiedVersion) return
		announcedVersion = version
		// A failed probe only withholds the option; it must never swallow the update notice.
		if (installChannel === 'direct') {
			macSelfUpdateAvailable = await canSelfUpdateMacBundle().catch(() => false)
			if (!allowPrerelease) homebrewOnMac = await canMoveUnderHomebrew().catch(() => false)
		} else if (installChannel === 'appimage') {
			appImageSelfUpdateAvailable = await canSelfUpdateAppImage().catch(() => false)
		}
		if (mainWindow.isDestroyed()) return
		const payload: UpdateAvailablePayload = {version, currentVersion: app.getVersion(), installChannel, homebrewAvailable: homebrewOnMac, macSelfUpdateAvailable, ...(installChannel === 'appimage' ? {appImageSelfUpdateAvailable} : {})}
		checkStatus = {kind: 'available', info: payload}
		mainWindow.webContents.send(IPC_CHANNELS.updaterAvailable, payload)
		notifiedVersion = version
	}

	autoUpdater.on('update-available', info => {
		sawUpdateAvailable = true
		const promise = announceUpdate(info).finally(() => {
			if (pendingAnnouncement === promise) pendingAnnouncement = null
		})
		pendingAnnouncement = promise
	})

	autoUpdater.on('update-not-available', () => {
		if (!sawUpdateAvailable && checkStatus.kind !== 'available') {
			sendStatusChanged({kind: 'upToDate', checkedAt: Date.now()})
		}
	})

	autoUpdater.on('download-progress', raw => {
		const progress = raw as {percent?: number; bytesPerSecond?: number; transferred?: number; total?: number}
		sendProgress({
			percent: typeof progress.percent === 'number' ? Math.max(0, Math.min(100, progress.percent)) : 0,
			bytesPerSecond: typeof progress.bytesPerSecond === 'number' ? progress.bytesPerSecond : 0,
			transferred: typeof progress.transferred === 'number' ? progress.transferred : 0,
			total: typeof progress.total === 'number' ? progress.total : 0
		})
	})

	// Set once the queue is saved for an install. Its downloads are stopped and
	// its tray, hotkeys and token window gone from then on, so an install that
	// fails restarts the app on this version rather than leave it half shut.
	let exitPrepared = false
	function restartWithoutUpdate(message: string): void {
		log.error('[updater] install failed after the queue was saved; restarting on this version', message)
		// On Linux AppImage, bare app.relaunch() targets the mounted /tmp/.mount_*
		// executable, which vanishes once this process exits.
		if (installChannel === 'appimage' && process.env.APPIMAGE) {
			app.relaunch({execPath: process.env.APPIMAGE})
		} else {
			app.relaunch()
		}
		app.quit()
	}

	autoUpdater.on('update-downloaded', () => {
		sendProgress({percent: 100, bytesPerSecond: 0, transferred: 0, total: 0}, true)
		// Save the queue and tear down hooks before resolving the IPC call or
		// invoking quitAndInstall, keeping the renderer button locked until exit.
		void quitGate
			.prepareForExit()
			.then(() => {
				exitPrepared = true
				autoUpdater.quitAndInstall(false, true)
				if (pendingInstall) {
					pendingInstall({ok: true})
					pendingInstall = null
				}
			})
			.catch((err: unknown) => {
				const message = err instanceof Error ? err.message : String(err)
				if (pendingInstall) {
					pendingInstall({ok: false, error: message})
					pendingInstall = null
				}
				restartWithoutUpdate(message)
			})
	})

	autoUpdater.on('error', err => {
		log.error('[updater]', err.message)
		if (pendingInstall) {
			pendingInstall({ok: false, error: err.message})
			pendingInstall = null
		} else if (checkStatus.kind === 'checking') {
			sendStatusChanged({kind: 'error', message: err.message})
		}
		if (exitPrepared) restartWithoutUpdate(err.message)
	})

	// The cask upgrade / bundle replacement swaps the .app bundle in place;
	// relaunching starts the new version from the same path. A second invoke
	// mid-upgrade must not fight over Homebrew locks or staging swaps.
	let customInstallRunning = false
	async function finishBundleUpdate(work: () => Promise<void>): Promise<UpdateInstallResult> {
		if (!announcedVersion) return {ok: false, error: 'No update has been announced.'}
		if (customInstallRunning) return {ok: false, error: 'An upgrade is already running.'}
		customInstallRunning = true
		try {
			await work()
		} catch (err) {
			customInstallRunning = false
			const message = err instanceof Error ? err.message : String(err)
			log.error('[updater] update install failed', message)
			return {ok: false, error: message}
		}
		// Keep customInstallRunning set once quit begins so a slow quit cannot restart.
		await quitGate.prepareForExit()
		exitPrepared = true
		app.relaunch()
		app.quit()
		return {ok: true}
	}

	handleRaw(IPC_CHANNELS.updaterGetState, (): UpdateCheckStatus => checkStatus)

	handleRaw(IPC_CHANNELS.updaterCheck, async (): Promise<UpdateCheckStatus> => {
		if (pendingInstall || customInstallRunning || exitPrepared) return checkStatus
		notifiedVersion = ''
		sawUpdateAvailable = false
		sendStatusChanged({kind: 'checking'})
		try {
			await autoUpdater.checkForUpdates()
			if (pendingAnnouncement) await pendingAnnouncement
			if (!sawUpdateAvailable && checkStatus.kind === 'checking') {
				sendStatusChanged({kind: 'upToDate', checkedAt: Date.now()})
			}
		} catch (err) {
			const message = err instanceof Error ? err.message : String(err)
			log.error('[updater] checkForUpdates failed', message)
			if (checkStatus.kind !== 'available') {
				sendStatusChanged({kind: 'error', message})
			}
		}
		return checkStatus
	})

	handleRaw(IPC_CHANNELS.updaterInstall, async (): Promise<UpdateInstallResult> => {
		// Defense-in-depth: the renderer never exposes the install button on these
		// channels, but a stray invoke must not clobber the external install.
		if (NON_INSTALLABLE.has(installChannel)) {
			return {ok: false, error: `install not supported for channel: ${installChannel}`}
		}
		if (pendingInstall || customInstallRunning || exitPrepared) {
			return {ok: false, error: 'An update is already installing.'}
		}

		if (installChannel === 'appimage' && !appImageSelfUpdateAvailable) {
			return {ok: false, error: 'The AppImage folder is read-only. Download the new release manually.'}
		}
		if (installChannel === 'homebrew') return finishBundleUpdate(() => upgradeCreelboxWithHomebrew(announcedVersion))
		if (installChannel === 'direct' && process.platform === 'darwin') {
			if (macSelfUpdateAvailable) {
				return finishBundleUpdate(() => installMacZipUpdate({feed: resolvedFeed.feed, updateInfo: announcedUpdateInfo, onProgress: progress => sendProgress(progress)}))
			}
			if (homebrewOnMac) return finishBundleUpdate(() => installCreelboxWithHomebrew(announcedVersion))
			return {ok: false, error: 'Move Creelbox to Applications to enable one-click in-app updates.'}
		}
		if (installChannel === 'direct' && homebrewOnMac) return finishBundleUpdate(() => installCreelboxWithHomebrew(announcedVersion))

		const {promise, resolve} = Promise.withResolvers<UpdateInstallResult>()
		pendingInstall = resolve
		autoUpdater.downloadUpdate().catch((err: Error) => {
			if (pendingInstall) {
				pendingInstall({ok: false, error: err.message})
				pendingInstall = null
			}
		})
		return promise
	})

	function checkForUpdates(): void {
		// A failed check fires the same `error` event as a failed download, which
		// would settle a running install as failed while it carries on.
		if (pendingInstall || customInstallRunning || exitPrepared) return
		autoUpdater.checkForUpdates().catch((err: Error) => {
			log.error('[updater] checkForUpdates failed', err.message)
		})
	}

	setTimeout(() => {
		checkForUpdates()
		setInterval(checkForUpdates, UPDATE_RECHECK_INTERVAL_MS).unref()
	}, FIRST_CHECK_DELAY_MS)
}
