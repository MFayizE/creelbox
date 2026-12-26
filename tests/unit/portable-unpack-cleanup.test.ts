// @vitest-environment node
import {mkdir, mkdtemp, rm, utimes, writeFile} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {afterEach, describe, expect, it} from 'vite-plus/test'
import {cleanupStalePortableUnpackDirs} from '@main/services/portableUnpackCleanup.js'

const tempRoots: string[] = []

afterEach(async () => {
	while (tempRoots.length > 0) {
		await rm(tempRoots.pop()!, {recursive: true, force: true})
	}
})

async function makePortableDir(parent: string, name: string, mtimeMs: number): Promise<string> {
	const dir = path.join(parent, name)
	await mkdir(path.join(dir, 'resources'), {recursive: true})
	await writeFile(path.join(dir, 'Creelbox.exe'), '')
	await writeFile(path.join(dir, 'resources', 'app.asar'), '')
	const sec = mtimeMs / 1000
	await utimes(dir, sec, sec)
	return dir
}

describe('cleanupStalePortableUnpackDirs (M-206)', () => {
	it('removes stale sibling Creelbox unpack dirs while keeping current, fresh, and unrelated dirs', async () => {
		const tempRoot = await mkdtemp(path.join(os.tmpdir(), 'creelbox-portable-sweep-'))
		tempRoots.push(tempRoot)
		const now = Date.now()
		const oldTime = now - 30 * 60 * 1000
		const freshTime = now - 10 * 1000

		const currentDir = await makePortableDir(tempRoot, 'current-run', oldTime)
		const staleDir = await makePortableDir(tempRoot, 'stale-crashed-run', oldTime)
		const freshDir = await makePortableDir(tempRoot, 'fresh-other-run', freshTime)
		const unrelatedDir = path.join(tempRoot, 'unrelated-temp')
		await mkdir(unrelatedDir, {recursive: true})
		await utimes(unrelatedDir, oldTime / 1000, oldTime / 1000)

		const removed = await cleanupStalePortableUnpackDirs({platform: 'win32', portableExecutableFile: 'C:\\Users\\u\\Downloads\\Creelbox-Portable.exe', execPath: path.join(currentDir, 'Creelbox.exe'), now})

		expect(removed).toEqual([staleDir])
		// Current, fresh, and unrelated dirs must survive.
		await expect(mkdir(currentDir)).rejects.toThrow()
		await expect(mkdir(freshDir)).rejects.toThrow()
		await expect(mkdir(unrelatedDir)).rejects.toThrow()
	})

	it('does nothing outside win32 or without PORTABLE_EXECUTABLE_FILE', async () => {
		expect(await cleanupStalePortableUnpackDirs({platform: 'linux', portableExecutableFile: '/tmp/foo', execPath: '/tmp/a/Creelbox'})).toEqual([])
		expect(await cleanupStalePortableUnpackDirs({platform: 'win32', portableExecutableFile: '', execPath: 'C:\\Temp\\a\\Creelbox.exe'})).toEqual([])
	})
})
