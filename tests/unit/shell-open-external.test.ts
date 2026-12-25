// @vitest-environment node

import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {describe, expect, it, vi, beforeEach} from 'vite-plus/test'

const handleCalls: {channel: string; fn: (e: unknown, payload: unknown) => unknown}[] = []
let trustedEvent: unknown = null

vi.mock('electron', () => ({
	app: {getName: vi.fn().mockReturnValue('creelbox'), getVersion: vi.fn().mockReturnValue('1.0.0'), getPath: vi.fn().mockReturnValue('/tmp')},
	dialog: {showOpenDialog: vi.fn()},
	shell: {openPath: vi.fn(), openExternal: vi.fn().mockResolvedValue(undefined), showItemInFolder: vi.fn()},
	ipcMain: {
		handle: vi.fn().mockImplementation((channel: string, fn: (e: unknown, p: unknown) => unknown) => {
			handleCalls.push({channel, fn: (e, p) => fn(e ?? trustedEvent, p)})
		}),
		removeHandler: vi.fn(),
		on: vi.fn()
	}
}))

import {registerFileHandlers} from '@main/ipc/fileHandlers.js'
import {IPC_CHANNELS} from '@shared/ipc.js'
import {shell} from 'electron'
import {registerTrustedTestSender} from '../helpers/trustedIpcEvent.js'

const allowedRoots: string[] = []

beforeEach(() => {
	handleCalls.length = 0
	allowedRoots.length = 0
	vi.clearAllMocks()
	trustedEvent = registerTrustedTestSender().event
	registerFileHandlers(
		{} as never,
		{getDependencyDir: vi.fn().mockReturnValue('/tmp/cache')} as never,
		() => ({}),
		() => allowedRoots
	)
})

function openExternalHandler() {
	const call = handleCalls.find(c => c.channel === IPC_CHANNELS.shellOpenExternal)
	if (!call) throw new Error(`handler for ${IPC_CHANNELS.shellOpenExternal} not registered`)
	return call.fn
}

describe('shell:openExternal IPC validation', () => {
	it('accepts https:// URLs', async () => {
		const result = (await openExternalHandler()(null, 'https://example.com')) as {ok: boolean}
		expect(result.ok).toBe(true)
		expect(shell.openExternal).toHaveBeenCalledWith('https://example.com/')
	})

	it('accepts http:// URLs', async () => {
		const result = (await openExternalHandler()(null, 'http://example.com')) as {ok: boolean}
		expect(result.ok).toBe(true)
		expect(shell.openExternal).toHaveBeenCalled()
	})

	it('rejects non-http scheme prefixed with http (httpevil:)', async () => {
		const result = (await openExternalHandler()(null, 'httpevil:payload')) as {ok: boolean}
		expect(result.ok).toBe(false)
		expect(shell.openExternal).not.toHaveBeenCalled()
	})

	it('rejects javascript: without calling openExternal', async () => {
		const result = (await openExternalHandler()(null, 'javascript:alert(1)')) as {ok: boolean}
		expect(result.ok).toBe(false)
		expect(shell.openExternal).not.toHaveBeenCalled()
	})

	it('rejects file: URL', async () => {
		const result = (await openExternalHandler()(null, 'file:///etc/passwd')) as {ok: boolean}
		expect(result.ok).toBe(false)
		expect(shell.openExternal).not.toHaveBeenCalled()
	})

	it('rejects mailto:', async () => {
		const result = (await openExternalHandler()(null, 'mailto:test@example.com')) as {ok: boolean}
		expect(result.ok).toBe(false)
		expect(shell.openExternal).not.toHaveBeenCalled()
	})

	it('rejects empty string', async () => {
		const result = (await openExternalHandler()(null, '')) as {ok: boolean}
		expect(result.ok).toBe(false)
		expect(shell.openExternal).not.toHaveBeenCalled()
	})

	it('rejects non-string payload', async () => {
		const r1 = (await openExternalHandler()(null, null)) as {ok: boolean}
		const r2 = (await openExternalHandler()(null, 42)) as {ok: boolean}
		expect(r1.ok).toBe(false)
		expect(r2.ok).toBe(false)
		expect(shell.openExternal).not.toHaveBeenCalled()
	})
})

describe('shell:openBinariesDir', () => {
	it('opens the folder managed dependencies install into, creating it on a first launch', async () => {
		const dir = path.join(await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-deps-')), 'runtime-cache', 'artifact-cache-v1')
		handleCalls.length = 0
		registerFileHandlers({} as never, {getDependencyDir: vi.fn().mockReturnValue(dir)} as never, () => ({}))
		vi.mocked(shell.openPath).mockResolvedValue('')
		const call = handleCalls.find(c => c.channel === IPC_CHANNELS.shellOpenBinariesDir)
		if (!call) throw new Error('openBinariesDir handler not registered')

		const result = (await call.fn(null, undefined)) as {ok: boolean}

		expect(result.ok).toBe(true)
		expect(shell.openPath).toHaveBeenCalledWith(dir)
		expect((await fs.stat(dir)).isDirectory()).toBe(true)
	})
})

describe('shell:openFolder IPC validation', () => {
	it('rejects files and non-existent paths without calling shell.openPath', async () => {
		const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-open-folder-'))
		const exeLikeFile = path.join(tmpDir, 'payload.bat')
		await fs.writeFile(exeLikeFile, 'echo bad')
		const call = handleCalls.find(c => c.channel === IPC_CHANNELS.shellOpenFolder)
		if (!call) throw new Error('openFolder handler not registered')

		try {
			const fileRes = (await call.fn(null, exeLikeFile)) as {ok: boolean}
			expect(fileRes.ok).toBe(false)
			const missingRes = (await call.fn(null, path.join(tmpDir, 'does-not-exist'))) as {ok: boolean}
			expect(missingRes.ok).toBe(false)
			expect(shell.openPath).not.toHaveBeenCalled()

			vi.mocked(shell.openPath).mockResolvedValue('')
			allowedRoots.push(tmpDir)
			const dirRes = (await call.fn(null, tmpDir)) as {ok: boolean}
			expect(dirRes.ok).toBe(true)
			expect(shell.openPath).toHaveBeenCalledWith(tmpDir)
		} finally {
			await fs.rm(tmpDir, {recursive: true, force: true})
		}
	})
})
