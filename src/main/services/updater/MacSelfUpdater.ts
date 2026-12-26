import {execFile} from 'node:child_process'
import {createHash, timingSafeEqual} from 'node:crypto'
import {constants as fsConstants, createWriteStream} from 'node:fs'
import {access, mkdtemp, readdir, readFile, rename, rm} from 'node:fs/promises'
import http, {type IncomingMessage} from 'node:http'
import https from 'node:https'
import os from 'node:os'
import path from 'node:path'
import {pipeline} from 'node:stream/promises'
import {promisify} from 'node:util'
import log from 'electron-log/main.js'
import {z} from 'zod'
import type {UpdateFeed} from '@main/updateFeed.js'
import type {UpdateProgressPayload} from '@shared/updaterTypes.js'

const execFileAsync = promisify(execFile)
const logger = log.scope('mac-self-updater')

const DOWNLOAD_TIMEOUT_MS = 10 * 60 * 1000
const PROGRESS_THROTTLE_MS = 100
const TRANSLOCATED_PREFIXES = ['/Volumes/', '/private/var/folders/', '/tmp/'] as const

const macUpdateFileSchema = z.object({url: z.string().min(1), sha512: z.string().min(1), size: z.number().positive().optional()})

export const macUpdateInfoSchema = z.object({version: z.string().min(1), files: z.array(macUpdateFileSchema).min(1), minimumSystemVersion: z.string().min(1).optional()})

export type MacUpdateFile = z.infer<typeof macUpdateFileSchema>

/** Locates the enclosing `.app` bundle for a running executable path. */
export function resolveMacAppBundlePath(execPath: string): string | null {
	let current = path.posix.normalize(execPath)
	while (current !== '/' && current !== '.') {
		if (current.endsWith('.app')) return current
		const parent = path.posix.dirname(current)
		if (parent === current) break
		current = parent
	}
	return null
}

/** True when a macOS direct install sits in a writable `.app` location outside DMG/translocation mounts. */
export async function canSelfUpdateMacBundle(execPath: string = process.execPath, platform: NodeJS.Platform = process.platform): Promise<boolean> {
	if (platform !== 'darwin') return false
	const bundlePath = resolveMacAppBundlePath(execPath)
	if (!bundlePath) return false
	if (TRANSLOCATED_PREFIXES.some(prefix => bundlePath.startsWith(prefix))) return false
	try {
		await access(path.posix.dirname(bundlePath), fsConstants.W_OK)
		await access(bundlePath, fsConstants.W_OK)
		return true
	} catch {
		return false
	}
}

/** Picks the matching architecture ZIP artifact from electron-updater's parsed update info. */
export function selectMacZipFile(files: readonly MacUpdateFile[], arch: string = process.arch): MacUpdateFile | null {
	const zips = files.filter(file => {
		const lower = file.url.toLowerCase()
		return lower.endsWith('.zip') && path.posix.basename(file.url) === file.url
	})
	if (zips.length === 0) return null
	const isArm64File = (file: MacUpdateFile): boolean => file.url.toLowerCase().includes('arm64')
	if (arch === 'arm64') return zips.find(isArm64File) ?? null
	return zips.find(file => !isArm64File(file)) ?? null
}

/** Stages the unpacked bundle beside the target `.app` so `rename()` never crosses volumes (EXDEV). */
export function resolveMacUpdateStagingParent(bundlePath: string): string {
	return path.posix.dirname(bundlePath)
}

/** Extracts `LSMinimumSystemVersion` from a macOS `Info.plist` XML string, or null if absent. */
export function parseInfoPlistMinimumSystemVersion(plistXml: string): string | null {
	const match = /<key>\s*LSMinimumSystemVersion\s*<\/key>\s*<string>\s*([^<\s]+)\s*<\/string>/i.exec(plistXml)
	return match?.[1] ?? null
}

function parseVersionParts(version: string): number[] | null {
	const trimmed = version.trim()
	if (!/^\d+(?:\.\d+)*$/.test(trimmed)) return null
	return trimmed.split('.').map(part => Number.parseInt(part, 10))
}

/** True when `currentVersion` is at least `minimumVersion` (e.g. `13.6` >= `13.0`). */
export function isMacOsVersionSupported(currentVersion: string, minimumVersion: string): boolean {
	const current = parseVersionParts(currentVersion)
	const minimum = parseVersionParts(minimumVersion)
	if (!current || !minimum) return true
	const length = Math.max(current.length, minimum.length)
	for (let i = 0; i < length; i++) {
		const a = current[i] ?? 0
		const b = minimum[i] ?? 0
		if (a !== b) return a > b
	}
	return true
}

function currentMacOsVersion(): string | null {
	if (typeof process.getSystemVersion === 'function') {
		const sys = process.getSystemVersion()
		if (parseVersionParts(sys)) return sys
	}
	const release = os.release()
	const major = Number.parseInt(release.split('.')[0] ?? '', 10)
	if (Number.isFinite(major) && major >= 20) return `${major - 9}.0`
	return null
}

/** Builds the verified HTTPS (or loopback test feed) download URL for a macOS ZIP asset. */
export function resolveMacZipUrl(feed: UpdateFeed, version: string, fileName: string): string {
	if (path.posix.basename(fileName) !== fileName || fileName.includes('..')) {
		throw new Error(`Refusing unsafe update asset name: ${fileName}`)
	}
	if (feed.provider === 'github') {
		const tag = version.startsWith('v') ? version : `v${version}`
		return `https://github.com/${encodeURIComponent(feed.owner)}/${encodeURIComponent(feed.repo)}/releases/download/${encodeURIComponent(tag)}/${encodeURIComponent(fileName)}`
	}
	const base = feed.url.endsWith('/') ? feed.url : `${feed.url}/`
	return new URL(encodeURIComponent(fileName), base).href
}

export function verifyBase64Sha512(actualBase64: string, expectedBase64: string): boolean {
	const actual = Buffer.from(actualBase64, 'base64')
	const expected = Buffer.from(expectedBase64, 'base64')
	return actual.length === 64 && actual.length === expected.length && timingSafeEqual(actual, expected)
}

async function isArm64AppleSilicon(): Promise<boolean> {
	if (process.arch === 'arm64') return true
	if (process.platform !== 'darwin') return false
	try {
		const {stdout} = await execFileAsync('/usr/sbin/sysctl', ['-n', 'sysctl.proc_translated'])
		return stdout.trim() === '1'
	} catch {
		return false
	}
}

const MAX_REDIRECTS = 5

function openResponseStream(urlString: string, redirectsLeft = MAX_REDIRECTS): Promise<IncomingMessage> {
	return new Promise((resolve, reject) => {
		const parsed = new URL(urlString)
		const client = parsed.protocol === 'https:' ? https : parsed.protocol === 'http:' ? http : null
		if (!client) {
			reject(new Error(`Unsupported update URL protocol: ${parsed.protocol}`))
			return
		}
		const req = client.get(parsed, {timeout: DOWNLOAD_TIMEOUT_MS}, res => {
			const status = res.statusCode ?? 0
			const location = res.headers.location
			if (status >= 300 && status < 400 && location) {
				res.resume()
				if (redirectsLeft <= 0) {
					reject(new Error('Update download failed: too many redirects'))
					return
				}
				resolve(openResponseStream(new URL(location, parsed).href, redirectsLeft - 1))
				return
			}
			if (status < 200 || status >= 300) {
				res.resume()
				reject(new Error(`Update download failed (HTTP ${status})`))
				return
			}
			resolve(res)
		})
		req.on('timeout', () => req.destroy(new Error('Update download timed out')))
		req.on('error', reject)
	})
}

async function downloadAndVerifyZip(url: string, destPath: string, expectedSha512: string, expectedSize: number | undefined, onProgress?: (progress: UpdateProgressPayload) => void): Promise<void> {
	const response = await openResponseStream(url)
	const headerTotal = Number(response.headers['content-length'] ?? 0)
	const total = headerTotal > 0 ? headerTotal : (expectedSize ?? 0)
	const hash = createHash('sha512')
	const startedAt = Date.now()
	let transferred = 0
	let lastEmitAt = 0

	response.on('data', (chunk: Buffer) => {
		hash.update(chunk)
		transferred += chunk.length
		const now = Date.now()
		if (onProgress && now - lastEmitAt >= PROGRESS_THROTTLE_MS) {
			lastEmitAt = now
			const elapsedSec = Math.max((now - startedAt) / 1000, 0.05)
			const percent = total > 0 ? Math.min(100, (transferred / total) * 100) : 0
			onProgress({percent, bytesPerSecond: Math.round(transferred / elapsedSec), transferred, total})
		}
	})

	await pipeline(response, createWriteStream(destPath))
	if (onProgress) {
		const elapsedSec = Math.max((Date.now() - startedAt) / 1000, 0.05)
		onProgress({percent: 100, bytesPerSecond: Math.round(transferred / elapsedSec), transferred, total: total || transferred})
	}

	const digest = hash.digest('base64')
	if (!verifyBase64Sha512(digest, expectedSha512)) {
		throw new Error('Update archive integrity check failed (SHA-512 mismatch).')
	}
}

async function findExtractedBundle(unpackDir: string, preferredName: string): Promise<string> {
	const entries = await readdir(unpackDir)
	const match = entries.find(name => name === preferredName) ?? entries.find(name => name.endsWith('.app'))
	if (!match) throw new Error('Update archive did not contain an application bundle.')
	const bundlePath = path.join(unpackDir, match)
	await access(path.join(bundlePath, 'Contents', 'Info.plist'), fsConstants.R_OK)
	return bundlePath
}

export interface MacSelfUpdateOptions {
	feed: UpdateFeed
	updateInfo: unknown
	execPath?: string
	macOsVersion?: string
	onProgress?: (progress: UpdateProgressPayload) => void
}

/**
 * Downloads, SHA-512 verifies, unpacks, and atomically replaces the running
 * `.app` bundle on macOS direct installs so updates complete without a browser download.
 */
export async function installMacZipUpdate({feed, updateInfo, execPath = process.execPath, macOsVersion, onProgress}: MacSelfUpdateOptions): Promise<void> {
	const parsed = macUpdateInfoSchema.safeParse(updateInfo)
	if (!parsed.success) {
		throw new Error('Release metadata did not provide macOS update files.')
	}
	const hostMacOs = macOsVersion ?? currentMacOsVersion()
	if (hostMacOs && parsed.data.minimumSystemVersion && !isMacOsVersionSupported(hostMacOs, parsed.data.minimumSystemVersion)) {
		throw new Error(`Creelbox ${parsed.data.version} requires macOS ${parsed.data.minimumSystemVersion} or later (this Mac runs ${hostMacOs}).`)
	}
	const bundlePath = resolveMacAppBundlePath(execPath)
	if (!bundlePath || !(await canSelfUpdateMacBundle(execPath, 'darwin'))) {
		throw new Error('Move Creelbox to Applications to enable one-click in-app updates.')
	}

	const arch = (await isArm64AppleSilicon()) ? 'arm64' : 'x64'
	const zipFile = selectMacZipFile(parsed.data.files, arch)
	if (!zipFile) {
		throw new Error(`No macOS ${arch} ZIP update asset was published for ${parsed.data.version}.`)
	}

	const zipUrl = resolveMacZipUrl(feed, parsed.data.version, zipFile.url)
	const stagingDir = await mkdtemp(path.join(resolveMacUpdateStagingParent(bundlePath), '.creelbox-mac-update-'))
	const archivePath = path.join(stagingDir, 'update.zip')
	const unpackDir = path.join(stagingDir, 'unpacked')
	const backupPath = `${bundlePath}.bak-${Date.now()}`

	try {
		logger.info('Downloading macOS update bundle', {version: parsed.data.version, arch, url: zipUrl})
		await downloadAndVerifyZip(zipUrl, archivePath, zipFile.sha512, zipFile.size, onProgress)

		await execFileAsync('/usr/bin/ditto', ['-xk', archivePath, unpackDir], {timeout: 120_000})
		const stagedApp = await findExtractedBundle(unpackDir, path.basename(bundlePath))
		if (hostMacOs) {
			const plistXml = await readFile(path.join(stagedApp, 'Contents', 'Info.plist'), 'utf8').catch(() => '')
			const minFromPlist = parseInfoPlistMinimumSystemVersion(plistXml)
			if (minFromPlist && !isMacOsVersionSupported(hostMacOs, minFromPlist)) {
				throw new Error(`Creelbox ${parsed.data.version} requires macOS ${minFromPlist} or later (this Mac runs ${hostMacOs}).`)
			}
		}
		await execFileAsync('/usr/bin/xattr', ['-dr', 'com.apple.quarantine', stagedApp]).catch(() => undefined)

		await rename(bundlePath, backupPath)
		try {
			await rename(stagedApp, bundlePath)
		} catch (swapError) {
			await rename(backupPath, bundlePath).catch(() => undefined)
			throw swapError
		}
		await rm(backupPath, {recursive: true, force: true}).catch(() => undefined)
		logger.info('Replaced macOS application bundle cleanly', {version: parsed.data.version, bundlePath})
	} finally {
		await rm(stagingDir, {recursive: true, force: true}).catch(() => undefined)
	}
}
