import {describe, expect, it, vi, type Mock} from 'vite-plus/test'
import {mkdtemp, readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import path from 'node:path'
import {UpstreamYtDlpIndexSource, buildUpstreamYtDlpIndex, isNewerYtDlpVersion, parseSha256Sums, type UpstreamYtDlpIndexLogger} from '@main/services/binary/UpstreamYtDlpIndex.js'

const SHA = 'a'.repeat(64)
const OTHER_SHA = 'b'.repeat(64)
const MACOS_SHA = 'c'.repeat(64)
const LINUX_ARM_SHA = 'd'.repeat(64)
const NOW = Date.parse('2026-12-13T00:00:00.000Z')

const RELEASE = JSON.stringify({
	tag_name: '2026.12.06',
	assets: [
		{name: 'yt-dlp.exe', size: 23634477, browser_download_url: 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.06/yt-dlp.exe'},
		{name: 'yt-dlp_linux', size: 41146552, browser_download_url: 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.06/yt-dlp_linux'},
		{name: 'yt-dlp_linux_aarch64', size: 40000000, browser_download_url: 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.06/yt-dlp_linux_aarch64'},
		{name: 'yt-dlp_macos', size: 39000000, browser_download_url: 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.06/yt-dlp_macos'}
	]
})
const SUMS = `${SHA}  yt-dlp.exe\n${OTHER_SHA}  yt-dlp_linux\n${LINUX_ARM_SHA}  yt-dlp_linux_aarch64\n${MACOS_SHA}  yt-dlp_macos\n`

function quiet(): UpstreamYtDlpIndexLogger & {info: Mock; warn: Mock} {
	return {info: vi.fn(), warn: vi.fn()}
}

async function manifestDir(): Promise<string> {
	return mkdtemp(path.join(tmpdir(), 'creelbox-upstream-'))
}

describe('parseSha256Sums', () => {
	it('reads the checksum of every asset the release lists', () => {
		const sums = parseSha256Sums(`${SUMS}not-a-line\n`)
		expect(sums.get('yt-dlp.exe')).toBe(SHA)
		expect(sums.get('yt-dlp_linux')).toBe(OTHER_SHA)
		expect(sums.get('yt-dlp_linux_aarch64')).toBe(LINUX_ARM_SHA)
		expect(sums.get('yt-dlp_macos')).toBe(MACOS_SHA)
		expect(sums.size).toBe(4)
	})
})

describe('isNewerYtDlpVersion', () => {
	it('orders yt-dlp date versions and refuses to guess at anything else', () => {
		expect(isNewerYtDlpVersion('2026.12.06', '2026.06.09')).toBe(true)
		expect(isNewerYtDlpVersion('2026.06.09', '2026.12.06')).toBe(false)
		expect(isNewerYtDlpVersion('2026.12.06', '2026.12.06')).toBe(false)
		expect(isNewerYtDlpVersion('nightly', '2026.06.09')).toBe(false)
	})
})

describe('buildUpstreamYtDlpIndex', () => {
	it('pins every target the release both ships and checksums', () => {
		const index = buildUpstreamYtDlpIndex('2026.12.06', [{name: 'yt-dlp.exe', size: 23634477}], parseSha256Sums(SUMS), new Date(NOW).toISOString())

		expect(index?.entries.map(entry => `${entry.platform}-${entry.arch}`)).toEqual(['win32-x64', 'win32-arm64'])
		expect(index?.entries[0]).toMatchObject({id: 'yt-dlp', version: '2026.12.06', sha256: SHA, size: 23634477, url: 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.06/yt-dlp.exe'})
	})

	// An entry without a published checksum could not be verified on install.
	it('leaves out an asset the release does not checksum', () => {
		expect(buildUpstreamYtDlpIndex('2026.12.06', [{name: 'yt-dlp.exe', size: 10}], new Map(), new Date(NOW).toISOString())).toBeNull()
	})
})

describe('UpstreamYtDlpIndexSource', () => {
	it('takes the latest release when it is newer than what is pinned', async () => {
		const fetchText = vi.fn(async (url: string) => (url.endsWith('SHA2-256SUMS') ? SUMS : RELEASE))
		const source = new UpstreamYtDlpIndexSource(await manifestDir(), fetchText, quiet(), () => NOW)

		const index = await source.load('2026.06.09')

		expect(index?.entries[0]?.version).toBe('2026.12.06')
		expect(fetchText).toHaveBeenCalledTimes(2)
	})

	it('stands aside when the pinned build is already the latest', async () => {
		const fetchText = vi.fn(async (url: string) => (url.endsWith('SHA2-256SUMS') ? SUMS : RELEASE))
		const source = new UpstreamYtDlpIndexSource(await manifestDir(), fetchText, quiet(), () => NOW)

		expect(await source.load('2026.12.06')).toBeNull()
		// The second look within a day is answered from the cache: never an older build (S-F10).
		expect(await source.load('2026.12.06')).toBeNull()
		expect(await source.load('2026.12.20')).toBeNull()
		expect(fetchText).toHaveBeenCalledTimes(2)
	})

	// Offline, rate-limited or a payload we cannot read: the caller keeps what it
	// has, and says so without warning -- a first launch with no network reaches
	// this every time, and a clean startup must log no warnings.
	it('returns nothing when the release cannot be read, and does not warn about it', async () => {
		const logger = quiet()
		const source = new UpstreamYtDlpIndexSource(
			await manifestDir(),
			async () => Promise.reject(new Error('offline')),
			logger,
			() => NOW
		)

		expect(await source.load('2026.06.09')).toBeNull()
		expect(logger.info).toHaveBeenCalledWith('Upstream yt-dlp release unavailable', expect.objectContaining({error: 'offline'}))
		expect(logger.warn).not.toHaveBeenCalled()
	})

	it('reads the cache instead of GitHub for a day, then looks again', async () => {
		const dir = await manifestDir()
		const fetchText = vi.fn(async (url: string) => (url.endsWith('SHA2-256SUMS') ? SUMS : RELEASE))
		let now = NOW
		const source = new UpstreamYtDlpIndexSource(dir, fetchText, quiet(), () => now)

		await source.load('2026.06.09')
		await source.load('2026.06.09')
		expect(fetchText).toHaveBeenCalledTimes(2)
		expect(JSON.parse(await readFile(path.join(dir, 'upstream-ytdlp-index.json'), 'utf8'))).toMatchObject({fetchedAt: new Date(NOW).toISOString()})

		now = NOW + 25 * 60 * 60 * 1000
		await source.load('2026.06.09')
		expect(fetchText).toHaveBeenCalledTimes(4)
	})
})
