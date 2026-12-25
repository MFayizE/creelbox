import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'

const ORIGINAL_PLATFORM = Object.getOwnPropertyDescriptor(process, 'platform')!
const ORIGINAL_EXEC_PATH = Object.getOwnPropertyDescriptor(process, 'execPath')!
const ORIGINAL_PORTABLE_ENV = process.env.PORTABLE_EXECUTABLE_FILE
const ORIGINAL_APPIMAGE_ENV = process.env.APPIMAGE
const ORIGINAL_APPDIR_ENV = process.env.APPDIR

function setPlatform(value: NodeJS.Platform): void {
	Object.defineProperty(process, 'platform', {value, configurable: true})
}

function setExecPath(value: string): void {
	Object.defineProperty(process, 'execPath', {value, configurable: true})
}

describe('detectInstallChannel', () => {
	beforeEach(() => {
		vi.resetModules()
		delete process.env.PORTABLE_EXECUTABLE_FILE
		delete process.env.APPIMAGE
		delete process.env.APPDIR
	})

	afterEach(() => {
		Object.defineProperty(process, 'platform', ORIGINAL_PLATFORM)
		Object.defineProperty(process, 'execPath', ORIGINAL_EXEC_PATH)
		if (ORIGINAL_PORTABLE_ENV === undefined) {
			delete process.env.PORTABLE_EXECUTABLE_FILE
		} else {
			process.env.PORTABLE_EXECUTABLE_FILE = ORIGINAL_PORTABLE_ENV
		}
		if (ORIGINAL_APPIMAGE_ENV === undefined) {
			delete process.env.APPIMAGE
		} else {
			process.env.APPIMAGE = ORIGINAL_APPIMAGE_ENV
		}
		if (ORIGINAL_APPDIR_ENV === undefined) {
			delete process.env.APPDIR
		} else {
			process.env.APPDIR = ORIGINAL_APPDIR_ENV
		}
		vi.restoreAllMocks()
	})

	it('detects scoop from a user-scope execPath on win32', async () => {
		setPlatform('win32')
		setExecPath('C:\\Users\\tester\\scoop\\apps\\creelbox\\current\\Creelbox.exe')
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('scoop')
	})

	it('detects scoop from a global-scope execPath on win32', async () => {
		setPlatform('win32')
		setExecPath('C:\\ProgramData\\scoop\\apps\\creelbox\\current\\Creelbox.exe')
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('scoop')
	})

	it('falls back to direct on win32 when execPath is a normal NSIS install', async () => {
		setPlatform('win32')
		setExecPath('C:\\Users\\tester\\AppData\\Local\\Programs\\Creelbox\\Creelbox.exe')
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('direct')
	})

	it('detects portable on win32 when PORTABLE_EXECUTABLE_FILE is set', async () => {
		setPlatform('win32')
		setExecPath('C:\\Users\\tester\\Downloads\\Creelbox-portable.exe')
		process.env.PORTABLE_EXECUTABLE_FILE = 'C:\\Users\\tester\\Downloads\\Creelbox-portable.exe'
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('portable')
	})

	it('scoop wins over portable detection (scoop installs do not set PORTABLE_EXECUTABLE_FILE in practice)', async () => {
		setPlatform('win32')
		setExecPath('C:\\Users\\tester\\scoop\\apps\\creelbox\\current\\Creelbox.exe')
		process.env.PORTABLE_EXECUTABLE_FILE = 'whatever'
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('scoop')
	})

	it('detects winget on win32 when the installer left its marker beside the executable', async () => {
		setPlatform('win32')
		setExecPath('C:\\Users\\tester\\AppData\\Local\\Programs\\Creelbox\\Creelbox.exe')
		vi.doMock('node:fs', () => ({default: {existsSync: (p: string) => p === 'C:\\Users\\tester\\AppData\\Local\\Programs\\Creelbox\\installed-by-winget'}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('winget')
		vi.doUnmock('node:fs')
	})

	it('scoop and portable win over a winget marker', async () => {
		setPlatform('win32')
		vi.doMock('node:fs', () => ({default: {existsSync: (p: string) => p.endsWith('installed-by-winget')}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		setExecPath('C:\\Users\\tester\\scoop\\apps\\creelbox\\current\\Creelbox.exe')
		expect(detectInstallChannel('creelbox')).toBe('scoop')
		setExecPath('C:\\Users\\tester\\Downloads\\Creelbox-portable.exe')
		process.env.PORTABLE_EXECUTABLE_FILE = 'C:\\Users\\tester\\Downloads\\Creelbox-portable.exe'
		expect(detectInstallChannel('creelbox')).toBe('portable')
		vi.doUnmock('node:fs')
	})

	it('detects scoop when portable unpack runs from %TEMP% with PORTABLE_EXECUTABLE_FILE in scoop apps (M-047)', async () => {
		setPlatform('win32')
		setExecPath('C:\\Users\\tester\\AppData\\Local\\Temp\\2xYzAb\\Creelbox.exe')
		process.env.PORTABLE_EXECUTABLE_FILE = 'C:\\Users\\tester\\Scoop\\Apps\\creelbox\\current\\Creelbox.exe'
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('scoop')
	})

	it('detects scoop in a custom root when manifest.json and install.json sit beside PORTABLE_EXECUTABLE_FILE (M-047)', async () => {
		setPlatform('win32')
		setExecPath('C:\\Users\\tester\\AppData\\Local\\Temp\\2xYzAb\\Creelbox.exe')
		process.env.PORTABLE_EXECUTABLE_FILE = 'D:\\Tools\\custom-scoop\\creelbox\\current\\Creelbox.exe'
		vi.doMock('node:fs', () => ({default: {existsSync: (p: string) => p === 'D:\\Tools\\custom-scoop\\creelbox\\current\\manifest.json' || p === 'D:\\Tools\\custom-scoop\\creelbox\\current\\install.json'}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('scoop')
		vi.doUnmock('node:fs')
	})

	it('detects homebrew on darwin only when running from /Applications and Caskroom exists (M-204)', async () => {
		setPlatform('darwin')
		setExecPath('/Applications/Creelbox.app/Contents/MacOS/Creelbox')
		vi.doMock('node:fs', () => ({default: {existsSync: (p: string) => p === '/opt/homebrew/Caskroom/creelbox'}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('homebrew')
		vi.doUnmock('node:fs')
	})

	it('reports direct on darwin when running outside /Applications even if Homebrew Caskroom exists (M-204)', async () => {
		setPlatform('darwin')
		setExecPath('/Users/tester/Downloads/Creelbox.app/Contents/MacOS/Creelbox')
		vi.doMock('node:fs', () => ({default: {existsSync: (p: string) => p === '/opt/homebrew/Caskroom/creelbox'}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('direct')
		vi.doUnmock('node:fs')
	})

	it('detects homebrew on darwin from a custom HOMEBREW_PREFIX when running from /Applications (M-204)', async () => {
		setPlatform('darwin')
		setExecPath('/Applications/Creelbox.app/Contents/MacOS/Creelbox')
		vi.stubEnv('HOMEBREW_PREFIX', '/Users/tester/homebrew')
		vi.doMock('node:fs', () => ({default: {existsSync: (p: string) => p === '/Users/tester/homebrew/Caskroom/creelbox'}}))
		try {
			const {detectInstallChannel} = await import('@main/installChannel.js')
			expect(detectInstallChannel('creelbox')).toBe('homebrew')
		} finally {
			vi.unstubAllEnvs()
			vi.doUnmock('node:fs')
		}
	})

	it('uses the supplied app name (not a hardcoded brand) for darwin Caskroom lookup', async () => {
		setPlatform('darwin')
		setExecPath('/Applications/Creelbox.app/Contents/MacOS/Creelbox')
		vi.doMock('node:fs', () => ({default: {existsSync: (p: string) => p === '/opt/homebrew/Caskroom/foobar'}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('foobar')).toBe('homebrew')
		expect(detectInstallChannel('creelbox')).toBe('direct')
		vi.doUnmock('node:fs')
	})

	it('falls back to direct on darwin when no Caskroom directory exists', async () => {
		setPlatform('darwin')
		vi.doMock('node:fs', () => ({default: {existsSync: () => false}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('direct')
		vi.doUnmock('node:fs')
	})

	describe('AppImage on linux', () => {
		// `links` maps a path to what it really is, as realpath would.
		async function detect({appImage, appDir, exec, links = {}}: {appImage: string; appDir?: string; exec: string; links?: Record<string, string>}): Promise<string> {
			setPlatform('linux')
			setExecPath(exec)
			process.env.APPIMAGE = appImage
			if (appDir !== undefined) process.env.APPDIR = appDir
			vi.doMock('node:fs', () => ({default: {existsSync: () => false, realpathSync: (p: string) => links[p] ?? p}}))
			try {
				const {detectInstallChannel} = await import('@main/installChannel.js')
				return detectInstallChannel('creelbox')
			} finally {
				vi.doUnmock('node:fs')
			}
		}

		it.each([
			['mounted', '/tmp/.mount_CreelXy12ab', '/tmp/.mount_CreelXy12ab/creelbox'],
			['mounted, with a trailing slash', '/tmp/.mount_CreelXy12ab/', '/tmp/.mount_CreelXy12ab/creelbox'],
			['started with --appimage-extract-and-run', '/tmp/appimage_extracted_0a1b', '/tmp/appimage_extracted_0a1b/creelbox'],
			['in a folder whose name starts with two dots', '/tmp/x', '/tmp/x/..app/creelbox']
		])('is one when the program runs from its own APPDIR: %s', async (_case, appDir, exec) => {
			expect(await detect({appImage: '/opt/Creelbox.AppImage', appDir, exec})).toBe('appimage')
		})

		it('is one when TMPDIR is a link, which the program path has resolved and APPDIR has not', async () => {
			expect(await detect({appImage: '/opt/Creelbox.AppImage', appDir: '/var/tmp/.mount_Creel', exec: '/data/tmp/.mount_Creel/creelbox', links: {'/var/tmp/.mount_Creel': '/data/tmp/.mount_Creel'}})).toBe('appimage')
		})

		it.each([
			['outside the APPDIR', '/tmp/.mount_Other', '/home/u/creelbox/creelbox'],
			['in a folder that only starts like the APPDIR', '/tmp/.mount_Other', '/tmp/.mount_Other2/creelbox'],
			['with an APPDIR that climbs out', '/tmp/.mount_Other/..', '/home/u/creelbox/creelbox'],
			['without an APPDIR', undefined, '/home/u/creelbox/creelbox'],
			['with an empty APPDIR', '', '/home/u/creelbox/creelbox'],
			['with a relative APPDIR', '.', '/home/u/creelbox/creelbox']
		])('is the tarball when APPIMAGE came from another program: %s', async (_case, appDir, exec) => {
			expect(await detect({appImage: '/opt/Other.AppImage', ...(appDir === undefined ? {} : {appDir}), exec})).toBe('tarball')
		})
	})

	it('treats a linux install that is neither Flatpak nor an AppImage as the tarball', async () => {
		setPlatform('linux')
		vi.doMock('node:fs', () => ({default: {existsSync: () => false}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('tarball')
		vi.doUnmock('node:fs')
	})

	it('ignores an empty APPIMAGE value', async () => {
		setPlatform('linux')
		process.env.APPIMAGE = ''
		vi.doMock('node:fs', () => ({default: {existsSync: () => false}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('tarball')
		vi.doUnmock('node:fs')
	})

	it('flatpak wins over APPIMAGE', async () => {
		setPlatform('linux')
		process.env.APPIMAGE = '/home/tester/Creelbox-linux-x64.AppImage'
		vi.doMock('node:fs', () => ({default: {existsSync: (p: string) => p === '/.flatpak-info'}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('flatpak')
		vi.doUnmock('node:fs')
	})

	it('detects flatpak on linux when /.flatpak-info exists', async () => {
		setPlatform('linux')
		vi.doMock('node:fs', () => ({default: {existsSync: (p: string) => p === '/.flatpak-info'}}))
		const {detectInstallChannel} = await import('@main/installChannel.js')
		expect(detectInstallChannel('creelbox')).toBe('flatpak')
		vi.doUnmock('node:fs')
	})
})
