// @vitest-environment node
import {describe, expect, it, vi} from 'vite-plus/test'

vi.mock('electron', () => ({
	app: {getName: () => 'creelbox', getVersion: () => '1.0.0', getPath: () => '/tmp'},
	ipcMain: {handle: vi.fn(), removeHandler: vi.fn(), on: vi.fn(), removeAllListeners: vi.fn()},
	safeStorage: {isEncryptionAvailable: () => false, encryptString: (s: string) => Buffer.from(s), decryptString: (b: Buffer) => b.toString('utf8')}
}))

import {ipcMain} from 'electron'
import {registerSettingsHandlers} from '@main/ipc/settingsHandlers.js'
import {setTrustedIpcSender} from '@main/ipc/utils.js'
import {IPC_CHANNELS} from '@shared/ipc.js'
import {defaultAppSettings} from '@shared/constants.js'
import {createFakeIpcSender} from '../helpers/trustedIpcEvent.js'

describe('settings:changed broadcast (M-226)', () => {
	it('broadcasts updated settings with proxyUrl password masked', async () => {
		const captured = new Map<string, (event: unknown, ...args: unknown[]) => Promise<unknown>>()
		vi.mocked(ipcMain.handle).mockImplementation((ch, fn) => {
			captured.set(ch, fn as (event: unknown, ...args: unknown[]) => Promise<unknown>)
		})
		const send = vi.fn()
		const sender = createFakeIpcSender()
		setTrustedIpcSender(sender.webContents)

		const base = defaultAppSettings('/tmp')
		let current = {...base}
		const settingsStore = {
			get: vi.fn(async () => current),
			update: vi.fn(async (patch: {common?: {proxyUrl?: string}}) => {
				current = {...current, common: {...current.common, ...patch.common}}
				return current
			})
		}

		registerSettingsHandlers({
			settingsStore: settingsStore as never,
			clipboardWatcher: {setEnabled: vi.fn()} as never,
			queueService: {setConcurrentDownloads: vi.fn(), setAutoRetryAttempts: vi.fn(), setAutoRemoveCompleted: vi.fn(), wakeScheduler: vi.fn()} as never,
			hotkeyService: {apply: vi.fn()} as never,
			exploreView: {destroy: vi.fn(), applyProxySetting: vi.fn(), applyAdBlockSetting: vi.fn(), applyIdleUnloadSetting: vi.fn(), applyZoomSetting: vi.fn(), applyThemeSetting: vi.fn()},
			onSettingsChanged: settings => send(IPC_CHANNELS.settingsChanged, settings)
		})

		const handler = captured.get(IPC_CHANNELS.settingsUpdate)
		expect(handler).toBeDefined()
		await handler?.(sender.event, {common: {proxyUrl: 'http://alice:TOPSECRET@proxy.example:8080'}})

		expect(send).toHaveBeenCalledTimes(1)
		const [channel, payload] = send.mock.calls[0] ?? []
		expect(channel).toBe(IPC_CHANNELS.settingsChanged)
		expect((payload as {common: {proxyUrl?: string}}).common.proxyUrl).toBe('http://alice:***@proxy.example:8080')
		expect(JSON.stringify(payload)).not.toContain('TOPSECRET')
	})
})
