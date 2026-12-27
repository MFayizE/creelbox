// @vitest-environment node
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {execFile} from 'node:child_process'
import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import {configureChildGroupRegistry, registerActiveChildGroup, sweepOrphanedChildGroups, unregisterActiveChildGroup} from '@main/utils/processRegistry.js'

vi.mock('node:child_process', () => ({execFile: vi.fn()}))

const tempDirs: string[] = []
const REAL_PLATFORM = process.platform

// What macOS's `ps` prints for a pid; null for a pid that is gone (exit code 1).
function mockPs(line: string | null): void {
	vi.mocked(execFile).mockImplementation(((_file: string, _args: string[], _opts: unknown, done: (err: Error | null, stdout: string) => void) => {
		if (line === null) done(new Error('exit code 1'), '')
		else done(null, line)
	}) as never)
}

afterEach(async () => {
	Object.defineProperty(process, 'platform', {value: REAL_PLATFORM})
	vi.mocked(execFile).mockReset()
	while (tempDirs.length > 0) {
		await rm(tempDirs.pop()!, {recursive: true, force: true})
	}
})

describe('sweepOrphanedChildGroups (M-189)', () => {
	it('signals only groups whose pgid, execPath, and startTime all match', async () => {
		const dir = await mkdtemp(path.join(os.tmpdir(), 'creelbox-proc-reg-'))
		tempDirs.push(dir)
		const registryPath = path.join(dir, 'active-child-groups.json')
		await writeFile(
			registryPath,
			JSON.stringify([
				{pgid: 1001, execPath: '/usr/bin/ffmpeg', startTime: '111'},
				{pgid: 1002, execPath: '/usr/bin/ffmpeg', startTime: '222'},
				{pgid: 1003, execPath: '/usr/bin/ffmpeg', startTime: '333'}
			]),
			'utf8'
		)

		const killed: Array<[number, string]> = []
		const signaled = await sweepOrphanedChildGroups(registryPath, {
			platform: 'linux',
			inspectProcess: async pid => {
				if (pid === 1001) return {execPath: '/usr/bin/ffmpeg', startTime: '111'} // exact match -> kill
				if (pid === 1002) return {execPath: '/usr/bin/python3', startTime: '222'} // wrong exe -> skip
				if (pid === 1003) return {execPath: '/usr/bin/ffmpeg', startTime: '999'} // reused pid -> skip
				return null
			},
			killGroup: (pgid, signal) => {
				killed.push([pgid, signal])
			}
		})

		expect(signaled).toEqual([1001])
		expect(killed).toEqual([[1001, 'SIGTERM']])
		await expect(readFile(registryPath, 'utf8')).rejects.toThrow()
	})
})

// macOS has no /proc: `ps` is the only way to tell a leftover from a reused pid.
describe('child groups on macOS', () => {
	const FFMPEG = '/Users/me/Library/Application Support/Creelbox/ffmpeg'
	const PS_LINE = `Sun Dec 27 06:50:01 2026     ${FFMPEG} -i in.ts out.mp4\n`

	async function recordedGroup(): Promise<string> {
		Object.defineProperty(process, 'platform', {value: 'darwin'})
		const dir = await mkdtemp(path.join(os.tmpdir(), 'creelbox-proc-mac-'))
		tempDirs.push(dir)
		const registryPath = configureChildGroupRegistry(dir)
		mockPs(PS_LINE)
		await registerActiveChildGroup(4242, FFMPEG)
		return registryPath
	}

	async function sweptGroups(registryPath: string): Promise<number[]> {
		const killed: number[] = []
		await sweepOrphanedChildGroups(registryPath, {killGroup: pgid => killed.push(pgid)})
		return killed
	}

	afterEach(() => unregisterActiveChildGroup(4242))

	it('stops an FFmpeg a crashed session left running', async () => {
		const registryPath = await recordedGroup()
		expect(await sweptGroups(registryPath)).toEqual([4242])
	})

	it.each([
		['another program has the pid now', 'Sun Dec 27 06:50:01 2026 /usr/sbin/cupsd -l\n'],
		['the same program started later', `Sun Dec 27 09:12:44 2026 ${FFMPEG} -i other.ts\n`],
		['a program whose name only begins the same', `Sun Dec 27 06:50:01 2026 ${FFMPEG}-wrapper -i in.ts\n`],
		['the process is gone', null]
	])('signals nothing when %s', async (_case, line) => {
		const registryPath = await recordedGroup()
		mockPs(line)
		expect(await sweptGroups(registryPath)).toEqual([])
	})

	it('does not record a child that closed while it was being read', async () => {
		Object.defineProperty(process, 'platform', {value: 'darwin'})
		const dir = await mkdtemp(path.join(os.tmpdir(), 'creelbox-proc-mac-'))
		tempDirs.push(dir)
		const registryPath = configureChildGroupRegistry(dir)
		let answer: (identity: {execPath: string; startTime: string}) => void = () => undefined
		const registered = registerActiveChildGroup(4242, FFMPEG, () => new Promise(resolve => (answer = resolve)))
		unregisterActiveChildGroup(4242)
		answer({execPath: FFMPEG, startTime: 'then'})
		await registered
		await expect(readFile(registryPath, 'utf8')).rejects.toThrow()
	})
})
