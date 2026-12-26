import {describe, expect, it, vi} from 'vite-plus/test'

const mocks = vi.hoisted(() => {
	const listeners = new Map<string, Set<(...args: unknown[]) => void>>()
	const webContents = {
		setUserAgent: vi.fn(),
		setWindowOpenHandler: vi.fn(),
		on: vi.fn(),
		executeJavaScript: vi.fn().mockResolvedValue(true),
		once(event: string, cb: (...args: unknown[]) => void) {
			const set = listeners.get(event) ?? new Set()
			set.add(cb)
			listeners.set(event, set)
		},
		removeListener(event: string, cb: (...args: unknown[]) => void) {
			listeners.get(event)?.delete(cb)
		},
		emit(event: string, ...args: unknown[]) {
			const set = listeners.get(event)
			if (!set) return
			const snapshot = [...set]
			set.clear()
			for (const cb of snapshot) cb(...args)
		},
		listenerCount(event: string) {
			return listeners.get(event)?.size ?? 0
		},
		removeAllListeners() {
			listeners.clear()
		}
	}
	const win = {webContents, loadURL: vi.fn().mockResolvedValue(undefined), isDestroyed: vi.fn(() => false), setSkipTaskbar: vi.fn(), destroy: vi.fn(), on: vi.fn()}
	const partition = {setPermissionRequestHandler: vi.fn(), setPermissionCheckHandler: vi.fn(), on: vi.fn(), setProxy: vi.fn().mockResolvedValue(undefined), closeAllConnections: vi.fn().mockResolvedValue(undefined)}
	return {webContents, win, partition}
})

vi.mock('electron', () => ({
	app: {getName: () => 'Creelbox', getVersion: () => '1.0.0', userAgentFallback: 'Mozilla/5.0 Creelbox/1.0.0'},
	BrowserWindow: class {
		constructor() {
			return mocks.win
		}
	},
	session: {fromPartition: () => mocks.partition}
}))

import {HiddenWindowTokenProvider} from '@main/token/providers/HiddenWindowTokenProvider.js'

describe('HiddenWindowTokenProvider load races (M-184)', () => {
	it('settles cleanly once when did-fail-load fires before did-finish-load', async () => {
		mocks.webContents.removeAllListeners()
		mocks.win.loadURL.mockImplementation(() => {
			queueMicrotask(() => {
				mocks.webContents.emit('did-fail-load', {}, -105, 'ERR_NAME_NOT_RESOLVED')
				mocks.webContents.emit('did-finish-load')
			})
			return Promise.resolve()
		})
		const provider = new HiddenWindowTokenProvider()
		await expect(provider.ensureReady()).rejects.toThrow('ERR_NAME_NOT_RESOLVED')
		expect(mocks.webContents.listenerCount('did-finish-load')).toBe(0)
		expect(mocks.webContents.listenerCount('did-fail-load')).toBe(0)
	})

	it('settles cleanly once when loadURL rejects directly', async () => {
		mocks.webContents.removeAllListeners()
		mocks.win.loadURL.mockRejectedValueOnce(new Error('ERR_ABORTED'))
		const provider = new HiddenWindowTokenProvider()
		await expect(provider.ensureReady()).rejects.toThrow('ERR_ABORTED')
		expect(mocks.webContents.listenerCount('did-finish-load')).toBe(0)
		expect(mocks.webContents.listenerCount('did-fail-load')).toBe(0)
	})
})
