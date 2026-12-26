// @vitest-environment node
import {readdirSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'

const {capturedInvoke, capturedOn} = vi.hoisted(() => ({capturedInvoke: new Map<string, (event: unknown, ...args: unknown[]) => unknown>(), capturedOn: new Map<string, (event: unknown, ...args: unknown[]) => void>()}))

vi.mock('electron', () => ({
	app: {getPath: vi.fn().mockReturnValue('/tmp'), getVersion: vi.fn().mockReturnValue('1.0.0'), getName: vi.fn().mockReturnValue('creelbox'), isPackaged: false, relaunch: vi.fn(), quit: vi.fn(), exit: vi.fn()},
	dialog: {showOpenDialog: vi.fn().mockResolvedValue({canceled: true, filePaths: []})},
	nativeTheme: {themeSource: 'system'},
	shell: {openPath: vi.fn().mockResolvedValue(''), openExternal: vi.fn().mockResolvedValue(undefined), showItemInFolder: vi.fn()},
	session: {defaultSession: {setProxy: vi.fn().mockResolvedValue(undefined), closeAllConnections: vi.fn().mockResolvedValue(undefined), webRequest: {onBeforeRequest: vi.fn()}}},
	ipcMain: {
		removeHandler: vi.fn((ch: string) => capturedInvoke.delete(ch)),
		handle: vi.fn((ch: string, fn: (event: unknown, ...args: unknown[]) => unknown) => capturedInvoke.set(ch, fn)),
		removeAllListeners: vi.fn((ch: string) => capturedOn.delete(ch)),
		on: vi.fn((ch: string, fn: (event: unknown, ...args: unknown[]) => void) => capturedOn.set(ch, fn))
	}
}))

vi.mock('electron-updater', () => {
	const au = {autoDownload: false, autoInstallOnAppQuit: false, on: vi.fn(), removeAllListeners: vi.fn(), setFeedURL: vi.fn(), checkForUpdates: vi.fn().mockResolvedValue(undefined), downloadUpdate: vi.fn().mockResolvedValue(undefined), quitAndInstall: vi.fn()}
	return {default: {autoUpdater: au}, autoUpdater: au}
})

import {registerIpcHandlers, type IpcDependencies} from '@main/ipc/registerIpcHandlers.js'
import {registerUpdaterHandlers} from '@main/ipc/registerUpdaterHandlers.js'
import {setTrustedIpcSender} from '@main/ipc/utils.js'
import {createFakeIpcSender, createForeignIpcEvent} from '../helpers/trustedIpcEvent.js'

const MAIN_DIR = path.resolve(__dirname, '../../src/main')

// Only `src/main/ipc/utils.ts` may register main-window IPC handlers directly.
// `ExploreAdBlocker.ts` serves Ghostery's internal adblocker channels inside
// the sandboxed Explore WebContents, not the main app UI.
const ALLOWED_RAW_IPC_FILES = new Set(['ipc/utils.ts', 'services/explore/ExploreAdBlocker.ts'])

function walkTs(dir: string): string[] {
	return readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
		const full = path.join(dir, entry.name)
		if (entry.isDirectory()) return walkTs(full)
		return entry.name.endsWith('.ts') ? [full] : []
	})
}

function makeDeps(mainWebContents: Electron.WebContents): IpcDependencies {
	const noopEmitter = {on: vi.fn(), off: vi.fn(), once: vi.fn(), removeListener: vi.fn()}
	const mainWindow = {isDestroyed: () => false, once: vi.fn(), on: vi.fn(), webContents: Object.assign(mainWebContents, {send: vi.fn(), on: vi.fn()})} as unknown as Electron.BrowserWindow

	return {
		mainWindow,
		downloadService: {...noopEmitter, start: vi.fn(), cancel: vi.fn(), pause: vi.fn(), resume: vi.fn()} as unknown as IpcDependencies['downloadService'],
		probeService: {...noopEmitter, probe: vi.fn(), cancel: vi.fn(), cancelOwned: vi.fn()} as unknown as IpcDependencies['probeService'],
		settingsStore: {get: vi.fn().mockResolvedValue({common: {}, playlist: {}, profiles: {}}), getSync: vi.fn().mockReturnValue({common: {}, playlist: {}, profiles: {}}), update: vi.fn()} as unknown as IpcDependencies['settingsStore'],
		queueService: {...noopEmitter, snapshot: vi.fn().mockReturnValue([]), snapshotPayload: vi.fn().mockReturnValue({items: [], schedulerPaused: false}), onProbeAbort: vi.fn(), onIntakeAdmission: vi.fn(), setTitleBackfillProbe: vi.fn()} as unknown as IpcDependencies['queueService'],
		binaryManager: {getDependencyDir: vi.fn().mockReturnValue('/tmp/bin'), getLastDiagnostic: vi.fn().mockReturnValue(null)} as unknown as IpcDependencies['binaryManager'],
		tokenService: {lastWarmUp: vi.fn().mockReturnValue(null)} as unknown as IpcDependencies['tokenService'],
		languageRef: {current: 'en'},
		clipboardWatcher: {setEnabled: vi.fn()} as unknown as IpcDependencies['clipboardWatcher'],
		hotkeyService: {...noopEmitter, getState: vi.fn(), apply: vi.fn(), testPress: vi.fn(), markRendererReady: vi.fn()} as unknown as IpcDependencies['hotkeyService'],
		playlistManifestStore: {register: vi.fn(), list: vi.fn().mockResolvedValue([])} as unknown as IpcDependencies['playlistManifestStore'],
		exploreView: {
			...noopEmitter,
			getState: vi.fn(),
			getTabs: vi.fn(),
			navigate: vi.fn(),
			tabCommand: vi.fn(),
			setBounds: vi.fn(),
			setVisible: vi.fn(),
			setActive: vi.fn(),
			setMuted: vi.fn(),
			signOut: vi.fn(),
			capture: vi.fn(),
			destroy: vi.fn(),
			applyProxySetting: vi.fn(),
			applyAdBlockSetting: vi.fn(),
			applyIdleUnloadSetting: vi.fn(),
			applyZoomSetting: vi.fn(),
			applyThemeSetting: vi.fn()
		} as unknown as IpcDependencies['exploreView'],
		launchGate: {snapshot: vi.fn().mockReturnValue([]), onChange: vi.fn().mockReturnValue(() => undefined), allowOnce: vi.fn(), routeChanged: vi.fn()},
		probeSlots: {snapshotHeld: vi.fn().mockReturnValue([]), onHeldChange: vi.fn().mockReturnValue(() => undefined), setBackgroundLimit: vi.fn()} as unknown as IpcDependencies['probeSlots'],
		suspectSignIns: {list: vi.fn().mockReturnValue([]), useAgain: vi.fn(), onChange: vi.fn().mockReturnValue(() => undefined)},
		intakeService: {...noopEmitter, add: vi.fn(), retry: vi.fn(), choose: vi.fn(), keptProbe: vi.fn(), takeListOffer: vi.fn(), dismissListOffer: vi.fn(), setWindowContext: vi.fn()} as unknown as IpcDependencies['intakeService']
	}
}

describe('IPC registration guard (M-133 / TEST-010)', () => {
	beforeEach(() => {
		capturedInvoke.clear()
		capturedOn.clear()
		setTrustedIpcSender(null)
	})

	it('forbids raw ipcMain.handle and ipcMain.on outside src/main/ipc/utils.ts (and documented ExploreAdBlocker exception)', () => {
		const offenders: string[] = []
		for (const file of walkTs(MAIN_DIR)) {
			const rel = path.relative(MAIN_DIR, file).replace(/\\/g, '/')
			if (ALLOWED_RAW_IPC_FILES.has(rel)) continue
			const content = readFileSync(file, 'utf8')
			if (/\bipcMain\.(handle|on)\s*\(/.test(content)) {
				offenders.push(rel)
			}
		}
		expect(offenders).toEqual([])
	})

	it('rejects foreign WebContents (even with app URL) and null events on every registered channel', async () => {
		const main = createFakeIpcSender('file:///app/index.html')
		const deps = makeDeps(main.webContents)
		registerIpcHandlers(deps)
		registerUpdaterHandlers(deps.mainWindow, {prepareForExit: vi.fn().mockResolvedValue(undefined)})

		// Sanity: full desktop surface registered.
		expect(capturedInvoke.size).toBeGreaterThanOrEqual(60)
		expect(capturedOn.size).toBeGreaterThanOrEqual(1)

		const foreignEvent = createForeignIpcEvent('file:///app/index.html')

		for (const [channel, handler] of capturedInvoke.entries()) {
			const fromForeign = await handler(foreignEvent, {})
			expect(fromForeign, `${channel} must reject foreign sender`).toMatchObject({ok: false, error: {code: 'ipc', message: 'Untrusted IPC sender'}})

			const fromNull = await handler(null, {})
			expect(fromNull, `${channel} must reject null event`).toMatchObject({ok: false, error: {code: 'ipc', message: 'Untrusted IPC sender'}})
		}

		for (const [, listener] of capturedOn.entries()) {
			expect(() => listener(foreignEvent, {})).not.toThrow()
			expect(() => listener(null, {})).not.toThrow()
		}
	})

	it('rejects invalid payloads on schema-validated channels even from the trusted main WebContents', async () => {
		const main = createFakeIpcSender('file:///app/index.html')
		const deps = makeDeps(main.webContents)
		registerIpcHandlers(deps)
		setTrustedIpcSender(main.webContents)

		const invalidCases: readonly [string, unknown][] = [
			['dialog:chooseFolder', './relative'],
			['dialog:chooseFolder', `${path.resolve('/tmp')}\0evil`],
			['dialog:chooseBrowserProfileFolder', '\\\\evil\\share\\profile'],
			['shell:openFolder', './relative'],
			['shell:openFolder', '\\\\evil\\share\\folder'],
			['shell:openFolder', `${path.resolve('/tmp')}\0evil`],
			['shell:openExternal', 'file:///etc/passwd'],
			['shell:openExternal', 'javascript:alert(1)'],
			['logs:uploadFeedbackDiagnostic', {}],
			['logs:uploadFeedbackDiagnostic', {reportId: '   '}],
			['dialog:chooseExecutable', 'not-a-dependency'],
			['queue:cmd:add', {not: 'an array'}],
			['queue:cmd:applySelectionAction', {action: 'explode', itemIds: []}],
			['settings:update', {common: {concurrentDownloads: -99}}]
		]

		for (const [channel, payload] of invalidCases) {
			const handler = capturedInvoke.get(channel)
			expect(handler, `expected handler for ${channel}`).toBeDefined()
			const res = await handler!(main.event, payload)
			expect(res, `${channel} must reject invalid payload ${JSON.stringify(payload)}`).toMatchObject({ok: false})
		}
	})
})
