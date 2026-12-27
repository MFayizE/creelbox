// @vitest-environment node
import {EventEmitter} from 'node:events'
import path from 'node:path'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

const spawnMock = vi.hoisted(() => vi.fn())
vi.mock('node:child_process', async importOriginal => ({...(await importOriginal<typeof import('node:child_process')>()), spawn: spawnMock}))

import {envWithFfmpegPaths, spawnFFmpeg, spawnYtDlp} from '@main/utils/process.js'
import {hardenProgramSearch} from '@main/utils/systemToolPath.js'

const REAL_PLATFORM = process.platform
const sep = path.delimiter
const FFMPEG = path.join('tools', 'ffmpeg')

function setPlatform(platform: NodeJS.Platform): void {
	Object.defineProperty(process, 'platform', {value: platform})
}

function spawnedEnv(): NodeJS.ProcessEnv {
	return spawnMock.mock.calls.at(-1)?.[2].env
}

beforeEach(() => spawnMock.mockImplementation(() => new EventEmitter()))

afterEach(() => {
	setPlatform(REAL_PLATFORM)
	vi.unstubAllEnvs()
	vi.unstubAllGlobals()
	spawnMock.mockReset()
})

// An empty element means "the current folder" to the Linux loader, and yt-dlp
// runs inside the download folder: a file saved there as libz.so.1 would load.
describe('library and program search lists of a child', () => {
	it.each([
		['unset', undefined, ['tools']],
		['empty', '', ['tools']],
		['ending in a separator', `/a${sep}`, ['tools', '/a']],
		['starting with a separator', `${sep}/a`, ['tools', '/a']],
		['with a hole in the middle', `/a${sep}${sep}/b`, ['tools', '/a', '/b']]
	])('holds no empty element when the inherited value is %s', (_name, inherited, expected) => {
		setPlatform('linux')
		vi.stubEnv('LD_LIBRARY_PATH', inherited)
		vi.stubEnv('PATH', inherited)

		const env = envWithFfmpegPaths(FFMPEG)

		expect(env.LD_LIBRARY_PATH?.split(sep)).toEqual(expected)
		expect(env.PATH?.split(sep)).toEqual(expected)
	})
})

describe('program search on Windows', () => {
	it('never looks in the download folder for a helper program', () => {
		setPlatform('win32')
		vi.stubEnv('NoDefaultCurrentDirectoryInExePath', undefined)

		spawnYtDlp('/bin/yt-dlp', [], FFMPEG)
		expect(spawnedEnv().NoDefaultCurrentDirectoryInExePath).toBe('1')

		spawnYtDlp('/bin/yt-dlp', [], null)
		expect(spawnedEnv().NoDefaultCurrentDirectoryInExePath).toBe('1')

		spawnFFmpeg(FFMPEG, [])
		expect(spawnedEnv().NoDefaultCurrentDirectoryInExePath).toBe('1')
	})

	it('sets the same rule for the app itself, and only on Windows', () => {
		const windows: NodeJS.ProcessEnv = {}
		hardenProgramSearch(windows, 'win32')
		expect(windows).toEqual({NoDefaultCurrentDirectoryInExePath: '1'})

		const linux: NodeJS.ProcessEnv = {}
		hardenProgramSearch(linux, 'linux')
		expect(linux).toEqual({})
	})

	// A copy of process.env is a plain object, and Windows spells the name `Path`.
	// The folders carry no drive letter: the separator is the test system's own,
	// and `C:` would split at the `:` of Linux and macOS.
	it('keeps the system path, however its name is spelled', () => {
		setPlatform('win32')
		vi.stubGlobal('process', {...process, platform: 'win32', env: {Path: ['system', 'other'].join(sep)}})

		const env = envWithFfmpegPaths(FFMPEG)

		expect(Object.keys(env).filter(name => name.toUpperCase() === 'PATH')).toEqual(['Path'])
		expect(env.Path?.split(sep)).toEqual(['tools', 'system', 'other'])
	})
})
