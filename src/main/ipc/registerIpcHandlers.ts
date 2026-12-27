import {app, nativeTheme, session, type BrowserWindow} from 'electron'
import type {SupportedLang} from '@shared/i18n/types.js'
import {currentRuntimeFacts, describeSessionContext} from '@main/utils/sessionContext.js'
import type {DownloadService} from '@main/services/DownloadService.js'
import type {ProbeService} from '@main/services/ProbeService.js'
import type {BinaryManager} from '@main/services/BinaryManager.js'
import type {TokenService} from '@main/services/TokenService.js'
import type {SettingsStore} from '@main/stores/SettingsStore.js'
import type {QueueService} from '@main/services/QueueService.js'
import {QueueJobLog} from '@main/services/download/queueJobLog.js'
import type {OutputLineEmit} from '@main/services/download/progressParser.js'
import type {ClipboardWatcher} from '@main/services/ClipboardWatcher.js'
import type {HotkeyService} from '@main/services/HotkeyService.js'
import type {ExploreViewHost} from '@main/services/explore/ExploreViewHost.js'
import type {PlaylistManifestStore} from '@main/stores/PlaylistManifestStore.js'
import type {LaunchGate} from '@main/services/LaunchGate.js'
import type {ProbeSlots} from '@main/services/ProbeSlots.js'
import type {IntakeService} from '@main/intake/IntakeService.js'
import {applyInterfaceSize} from '@main/interfaceSize.js'
import {DownloadEventBridge} from '@main/services/DownloadEventBridge.js'
import {QueueEventBridge} from '@main/services/QueueEventBridge.js'
import {QueueTransferBridge} from '@main/services/QueueTransferBridge.js'
import {ProbeEventBridge} from '@main/services/ProbeEventBridge.js'
import {WarmupService, type WarmupRunObserver} from '@main/services/WarmupService.js'
import {applyNativeThemeSource} from '@main/windowPresentation.js'
import {registerAppHandlers} from './appHandlers.js'
import {registerWindowHandlers} from './windowHandlers.js'
import {registerDownloadHandlers} from './downloadHandlers.js'
import {registerSettingsHandlers} from './settingsHandlers.js'
import {registerFileHandlers} from './fileHandlers.js'
import {registerHotkeyHandlers} from './hotkeyHandlers.js'
import {registerQueueHandlers} from './queueHandlers.js'
import {registerDiagnosticsHandlers} from './diagnosticsHandlers.js'
import {registerPlaylistHandlers} from './playlistHandlers.js'
import {registerExploreHandlers} from './exploreHandlers.js'
import {registerSiteRequestHandlers} from './siteRequestHandlers.js'
import {registerSignInHandlers} from './signInHandlers.js'
import type {SuspectSignIns} from '@main/services/SuspectSignIns.js'
import {registerIntakeHandlers} from './intakeHandlers.js'
import {clearTrustedIpcSender, setTrustedIpcSender} from './utils.js'
import {ensureCleanUrlReady} from '@shared/cleanUrl.js'
import {IPC_CHANNELS} from '@shared/ipc.js'
import {applyMainWindowProxy} from '@main/services/sessionProxy.js'

export interface IpcDependencies {
	mainWindow: BrowserWindow
	downloadService: DownloadService
	probeService: ProbeService
	settingsStore: SettingsStore
	queueService: QueueService
	binaryManager: BinaryManager
	tokenService: TokenService
	languageRef: {current: SupportedLang}
	clipboardWatcher: ClipboardWatcher
	hotkeyService: HotkeyService
	playlistManifestStore: PlaylistManifestStore
	exploreView: ExploreViewHost
	launchGate: Pick<LaunchGate, 'snapshot' | 'onChange' | 'allowOnce' | 'routeChanged'>
	probeSlots: ProbeSlots
	suspectSignIns: Pick<SuspectSignIns, 'list' | 'useAgain' | 'onChange'>
	intakeService: IntakeService
	// Rebuilds the native application menu (macOS) after a language, style, theme, or speed-limit change.
	refreshAppMenu?: () => void
	// Watches each warmup run; the warmup report is one.
	warmupObserver?: WarmupRunObserver
}

let activeDownloadBridge: DownloadEventBridge | null = null
let activeQueueBridge: QueueEventBridge | null = null
let activeQueueTransferBridge: QueueTransferBridge | null = null
// One log for the window's lifetime; its listener is replaced with the window.
const jobLog = new QueueJobLog()
let activeJobLogListener: OutputLineEmit | null = null
let activeProbeBridge: ProbeEventBridge | null = null

export function registerIpcHandlers(deps: IpcDependencies): void {
	const {mainWindow, downloadService, probeService, settingsStore, queueService, binaryManager, tokenService, languageRef, clipboardWatcher, hotkeyService, playlistManifestStore, exploreView, launchGate, probeSlots, suspectSignIns, intakeService, refreshAppMenu, warmupObserver} = deps

	const mainWebContents = mainWindow.webContents
	setTrustedIpcSender(mainWebContents)
	mainWindow.once?.('closed', () => clearTrustedIpcSender(mainWebContents))
	const mainSessionProxy = applyMainWindowProxy(session.defaultSession, mainWebContents, () => settingsStore.getSync().common.proxyUrl)
	// Load the full ClearURLs catalog lazily in main (matching App.tsx) so main/renderer clean identically.
	setTimeout(() => void ensureCleanUrlReady(), 1200).unref()

	const warmupService = new WarmupService({binaryManager, tokenService, window: mainWindow, observer: warmupObserver})
	registerAppHandlers({warmupService, binaryManager, settingsStore, languageRef, onLanguageChanged: refreshAppMenu})
	registerWindowHandlers(mainWindow)
	registerDownloadHandlers({downloadService, probeService, settingsStore})
	registerSettingsHandlers({
		settingsStore,
		clipboardWatcher,
		queueService,
		hotkeyService,
		exploreView,
		onProxyChanged: () => {
			launchGate.routeChanged()
			mainSessionProxy.syncNow()
		},
		onMenuStateChanged: refreshAppMenu,
		onThemeChanged: theme => applyNativeThemeSource(nativeTheme, theme),
		onInterfaceSizeChanged: zoom => applyInterfaceSize(mainWindow, zoom),
		onConcurrentProbesChanged: limit => probeSlots.setBackgroundLimit(limit),
		onSettingsChanged: settings => {
			if (!mainWindow.isDestroyed()) mainWindow.webContents.send(IPC_CHANNELS.settingsChanged, settings)
		}
	})
	registerFileHandlers(
		mainWindow,
		binaryManager,
		() => describeSessionContext(currentRuntimeFacts(app.getVersion()), settingsStore.getSync(), tokenService.lastWarmUp()),
		() => [settingsStore.getSync().common.defaultOutputDir, ...queueService.snapshot().map(item => item.outputDir)]
	)
	registerHotkeyHandlers({hotkeyService})
	registerQueueHandlers(queueService, probeService, jobLog)
	registerDiagnosticsHandlers()
	registerPlaylistHandlers(playlistManifestStore, settingsStore)
	registerExploreHandlers({exploreView})
	registerSiteRequestHandlers(launchGate, probeSlots, mainWindow)
	registerSignInHandlers(suspectSignIns, mainWindow)
	registerIntakeHandlers(intakeService)

	activeDownloadBridge?.detach()
	activeDownloadBridge = new DownloadEventBridge(downloadService, mainWindow)
	activeDownloadBridge.attach()

	activeProbeBridge?.detach()
	activeProbeBridge = new ProbeEventBridge(probeService, mainWindow)
	activeProbeBridge.attach()

	activeQueueBridge?.detach()
	activeQueueBridge = new QueueEventBridge(queueService, mainWindow)
	activeQueueBridge.attach()

	if (activeJobLogListener) downloadService.off('outputLine', activeJobLogListener)
	jobLog.clear()
	activeQueueTransferBridge?.detach()
	activeQueueTransferBridge = new QueueTransferBridge(downloadService, queueService, mainWindow)
	// What a job says, kept in memory for as long as its row is around, so the
	// details panel can show what happened without a channel of its own.
	activeJobLogListener = ({jobId, line}) => {
		const row = queueService.findByJobId(jobId)
		if (row) jobLog.record(row.id, jobId, line)
	}
	downloadService.on('outputLine', activeJobLogListener)
	activeQueueTransferBridge.attach()
}
