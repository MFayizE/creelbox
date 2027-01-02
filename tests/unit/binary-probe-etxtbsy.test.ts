import {EventEmitter} from 'node:events'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'

const {execFileMock} = vi.hoisted(() => ({execFileMock: vi.fn()}))

vi.mock('node:child_process', async () => {
	const actual = await vi.importActual<typeof import('node:child_process')>('node:child_process')
	return {...actual, execFile: execFileMock}
})

import {probeBinary} from '@main/services/binary/BinaryProbe.js'

function busyError(): NodeJS.ErrnoException {
	return Object.assign(new Error('spawn ETXTBSY'), {code: 'ETXTBSY', errno: -26})
}

function fakeChild(): EventEmitter {
	return new EventEmitter()
}

describe('probeBinary ETXTBSY handling', () => {
	beforeEach(() => {
		execFileMock.mockReset()
	})

	it('retries when execFile throws ETXTBSY synchronously and succeeds once the file is ready', async () => {
		execFileMock.mockImplementationOnce(() => {
			throw busyError()
		})
		execFileMock.mockImplementationOnce((_file: string, _args: string[], _opts: unknown, cb: (err: Error | null, stdout: string, stderr: string) => void) => {
			queueMicrotask(() => cb(null, '2026.12.22.232701\n', ''))
			return fakeChild()
		})

		const result = await probeBinary('/tmp/yt-dlp', ['--version'], 5_000)

		expect(result).toEqual({ok: true, output: '2026.12.22.232701'})
		expect(execFileMock).toHaveBeenCalledTimes(2)
	})

	it('retries when execFile reports ETXTBSY asynchronously via callback', async () => {
		execFileMock.mockImplementationOnce((_file: string, _args: string[], _opts: unknown, cb: (err: Error | null, stdout: string, stderr: string) => void) => {
			queueMicrotask(() => cb(busyError(), '', ''))
			return fakeChild()
		})
		execFileMock.mockImplementationOnce((_file: string, _args: string[], _opts: unknown, cb: (err: Error | null, stdout: string, stderr: string) => void) => {
			queueMicrotask(() => cb(null, '2026.12.22.232701\n', ''))
			return fakeChild()
		})

		const result = await probeBinary('/tmp/yt-dlp', ['--version'], 5_000)

		expect(result).toEqual({ok: true, output: '2026.12.22.232701'})
		expect(execFileMock).toHaveBeenCalledTimes(2)
	})

	it('resolves spawn_failed instead of rejecting when ETXTBSY persists', async () => {
		execFileMock.mockImplementation(() => {
			throw busyError()
		})

		const result = await probeBinary('/tmp/yt-dlp', ['--version'], 5_000)

		expect(result.ok).toBe(false)
		if (result.ok) return
		expect(result.failure.kind).toBe('spawn_failed')
		expect(result.failure.osCode).toBe('ETXTBSY')
		expect(execFileMock).toHaveBeenCalledTimes(4)
	})

	it('stops retrying ETXTBSY immediately when aborted', async () => {
		const controller = new AbortController()
		execFileMock.mockImplementationOnce(() => {
			controller.abort()
			throw busyError()
		})

		const result = await probeBinary('/tmp/yt-dlp', ['--version'], 5_000, controller.signal)

		expect(result.ok).toBe(false)
		if (result.ok) return
		expect(result.cancelled).toBe(true)
		expect(execFileMock).toHaveBeenCalledTimes(1)
	})
})
