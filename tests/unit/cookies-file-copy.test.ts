// @vitest-environment node
import {spawnSync} from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {sweepCookiesFileCopies, withPrivateCookiesFileCopy} from '@main/services/cookiesFileCopy.js'

const DAY_MS = 24 * 60 * 60 * 1000
let temp: string

beforeEach(async () => {
	temp = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-cookie-sweep-'))
	// os.tmpdir() reads these at each call: a real sweep must not see the real folder.
	for (const name of ['TMPDIR', 'TEMP', 'TMP']) vi.stubEnv(name, temp)
})

afterEach(async () => {
	vi.unstubAllEnvs()
	await fs.rm(temp, {recursive: true, force: true})
})

async function leftOver(name: string): Promise<string> {
	const dir = path.join(temp, name)
	await fs.mkdir(dir)
	await fs.writeFile(path.join(dir, 'cookies.txt'), 'secret')
	return dir
}

function endedProcessId(): number {
	const {pid} = spawnSync(process.execPath, ['--version'])
	return pid
}

describe('sweepCookiesFileCopies', () => {
	it('deletes the copies of a session that ended without cleaning up', async () => {
		await leftOver(`creelbox-cookies-${endedProcessId()}-aB3xY9`)
		// The same process id, handed out again after a restart (always so in Flatpak).
		await leftOver(`creelbox-cookies-${process.pid}-aB3xY9`)

		await sweepCookiesFileCopies()

		expect(await fs.readdir(temp)).toEqual([])
	})

	it('keeps the copy another running Creelbox uses', async () => {
		const live = `creelbox-cookies-${process.ppid}-aB3xY9`
		await leftOver(live)

		await sweepCookiesFileCopies()

		expect(await fs.readdir(temp)).toEqual([live])
	})

	it('deletes the copies of older versions, which name no process, once they are a day old', async () => {
		await leftOver('creelbox-cookies-aB3xY9')

		await sweepCookiesFileCopies()
		expect(await fs.readdir(temp)).toEqual(['creelbox-cookies-aB3xY9'])

		await sweepCookiesFileCopies(Date.now() + DAY_MS + 60_000)
		expect(await fs.readdir(temp)).toEqual([])
	})

	it('touches nothing else in the temp folder', async () => {
		const names = ['creelbox-cookies-mine-aB3xY9', 'creelbox-cookies.txt', 'other-cookies-aB3xY9']
		for (const name of names) await leftOver(name)

		await sweepCookiesFileCopies(Date.now() + DAY_MS * 30)

		expect((await fs.readdir(temp)).sort()).toEqual([...names].sort())
	})

	it('recognises the copies this version makes', async () => {
		const source = path.join(temp, 'cookies.txt')
		await fs.writeFile(source, 'secret')

		await withPrivateCookiesFileCopy(source, async copyPath => {
			expect(await fs.readFile(copyPath, 'utf8')).toBe('secret')
			await sweepCookiesFileCopies()
		})

		expect(await fs.readdir(temp)).toEqual(['cookies.txt'])
	})
})
