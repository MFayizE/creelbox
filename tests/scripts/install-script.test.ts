import {spawnSync} from 'node:child_process'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {afterEach, describe, expect, it} from 'vite-plus/test'

const SCRIPT = path.resolve(import.meta.dirname, '../../scripts/install.sh')
const tempDirs: string[] = []

afterEach(async () => {
	await Promise.all(tempDirs.splice(0).map(dir => fs.rm(dir, {recursive: true, force: true})))
})

// Runs the script the way the README does (`curl … | sh -s -- <flag>`), with a
// fake `uname` reporting macOS so a flag that parses stops at the OS check
// instead of installing anything.
async function runInstallScript(flag: string): Promise<{status: number | null; stderr: string}> {
	const binDir = await fs.mkdtemp(path.join(os.tmpdir(), 'creelbox-install-script-'))
	tempDirs.push(binDir)
	await fs.writeFile(path.join(binDir, 'uname'), '#!/bin/sh\necho Darwin\n', {mode: 0o755})
	const result = spawnSync('sh', ['-s', '--', flag], {input: await fs.readFile(SCRIPT, 'utf8'), env: {...process.env, PATH: `${binDir}${path.delimiter}${process.env.PATH ?? ''}`}, encoding: 'utf8'})
	return {status: result.status, stderr: result.stderr}
}

describe.skipIf(process.platform === 'win32')('install.sh options', () => {
	it.each(['--appimage', '--flatpak'])('accepts %s', async flag => {
		const {status, stderr} = await runInstallScript(flag)
		expect(status).toBe(1)
		expect(stderr).toContain('This script is for Linux')
		expect(stderr).not.toContain('Unknown option')
	})

	it('names every install option when given an unknown one', async () => {
		const {status, stderr} = await runInstallScript('--bogus')
		expect(status).toBe(1)
		expect(stderr).toContain('Unknown option: --bogus')
		expect(stderr).toContain('--appimage')
		expect(stderr).toContain('--flatpak')
	})
})

describe('desktop packaging, installer & README parity (IMP-048)', () => {
	const ROOT = path.resolve(import.meta.dirname, '../..')

	it('uses lowercase package.json name in scripts/install.sh uninstall message (M-343)', async () => {
		const pkg = JSON.parse(await fs.readFile(path.join(ROOT, 'package.json'), 'utf8')) as {name: string}
		const script = await fs.readFile(SCRIPT, 'utf8')
		expect(script).toContain(`/${pkg.name}`)
		expect(script).not.toContain('~/.config/Creelbox')
	})

	it('configures portable.unpackDirName: true so a second launch never deletes files of the running one (M-206)', async () => {
		const builderConfig = await fs.readFile(path.join(ROOT, 'electron-builder.json5'), 'utf8')
		expect(builderConfig).toMatch(/"portable"\s*:\s*\{[\s\S]*?"unpackDirName"\s*:\s*true/)
	})

	it('defines customCheckAppRunning graceful close and optional data deletion in build/installer.nsh (M-207, M-343)', async () => {
		const nsh = await fs.readFile(path.join(ROOT, 'build/installer.nsh'), 'utf8')
		expect(nsh).toContain('!macro customCheckAppRunning')
		expect(nsh).toContain('CloseMainWindow')
		expect(nsh).toContain('MB_DEFBUTTON2')
		expect(nsh).toContain('$APPDATA\\creelbox')
	})

	it('keeps Homebrew cask metadata current in release.yml (M-203, M-343)', async () => {
		const releaseYml = await fs.readFile(path.join(ROOT, '.github/workflows/release.yml'), 'utf8')
		expect(releaseYml).toContain('Electron 45 requires macOS 13')
		expect(releaseYml).toContain('~/Library/Application Support/creelbox')
	})

	it('matches README install instructions to Android 64-bit abiFilters, Linux x86_64, macOS 15+ and Scoop (M-344, OD-028)', async () => {
		const enMjs = await fs.readFile(path.join(ROOT, 'readme-src/locales/en.mjs'), 'utf8')
		const readme = await fs.readFile(path.join(ROOT, 'README.md'), 'utf8')
		const gradle = await fs.readFile(path.join(ROOT, 'apps/android/android/app/build.gradle'), 'utf8')
		expect(gradle).toContain('arm64-v8a')
		expect(gradle).toContain('x86_64')
		for (const doc of [enMjs, readme]) {
			expect(doc).toContain('64-bit')
			expect(doc).toContain('x86_64')
			expect(doc).toContain('Privacy & Security')
			expect(doc).toContain('Scoop')
			expect(doc).not.toContain('Control-click')
			expect(doc).not.toContain('picks the right build for your machine and puts it on your PATH')
		}
	})
})
