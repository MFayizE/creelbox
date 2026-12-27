// @vitest-environment node
import {spawn} from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'
import {cleanupTempDirByPath} from '@main/services/download/cleanup.js'

describe('cleanupTempDirByPath', () => {
	// Windows refuses to delete a folder another program is in, as a virus scanner
	// is for a moment after a file was written.
	it.runIf(process.platform === 'win32')('waits for a program that holds the folder for a moment', async () => {
		const outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-locked-temp-'))
		const tempDir = path.join(outputDir, '.creelbox-temp', 'job-1')
		await fs.mkdir(tempDir, {recursive: true})
		const holder = spawn(process.execPath, ['-e', 'console.log("in"); setTimeout(() => {}, 700)'], {cwd: tempDir, stdio: ['ignore', 'pipe', 'ignore']})
		try {
			await new Promise(resolve => holder.stdout.once('data', resolve))

			await cleanupTempDirByPath(tempDir, outputDir)

			await expect(fs.readdir(outputDir)).resolves.toEqual([])
		} finally {
			if (holder.exitCode === null) await new Promise(resolve => holder.once('exit', resolve))
			await fs.rm(outputDir, {recursive: true, force: true})
		}
	})
})
