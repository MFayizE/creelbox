// The yt-dlp builds Creelbox has installed. Each one has a folder named by its
// cache key; an update adds a folder and never writes into an old one.

import {constants as fsConstants} from 'node:fs'
import fsPromises from 'node:fs/promises'
import path from 'node:path'
import log from 'electron-log/main.js'
import {normalizeRuntimeExecutablePath, runtimeBinaryArchFor, runtimeBinaryPlatformFor, validateRuntimeBinaryManifestEntry} from '@shared/runtimeBinaryManifest.js'
import type {RuntimeBinaryManifestEntry} from '@shared/types.js'
import {removeCachedArtifact, sha256ForFile} from './BinaryDownloader.js'
import {runtimeBinaryCacheKeyHash, runtimeBinaryManifestHash} from './RuntimeBinaryMaterializer.js'

const logger = log.scope('installed-yt-dlp')

export interface InstalledYtDlp {
	manifest: RuntimeBinaryManifestEntry
	cacheKey: string
	dir: string
	executablePath: string
	installedAt: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// What the folder's own record says, or null for a folder that is not provably
// one of ours: no record, another tool's, or a record that names another folder.
async function readInstall(dir: string): Promise<InstalledYtDlp | null> {
	try {
		if (!(await fsPromises.lstat(dir)).isDirectory()) return null
		const parsed: unknown = JSON.parse(await fsPromises.readFile(path.join(dir, 'metadata.json'), 'utf8'))
		if (!isRecord(parsed)) return null
		const manifestResult = validateRuntimeBinaryManifestEntry(parsed.manifest)
		if (!manifestResult.ok) return null
		const manifest = manifestResult.value
		const cacheKey = runtimeBinaryCacheKeyHash(manifest)
		if (manifest.id !== 'yt-dlp' || manifest.format !== 'raw' || cacheKey !== path.basename(dir)) return null
		if (parsed.cacheKey !== cacheKey || parsed.manifestHash !== runtimeBinaryManifestHash(manifest) || typeof parsed.executablePath !== 'string') return null
		const executablePath = normalizeRuntimeExecutablePath(parsed.executablePath)
		if (!executablePath || executablePath !== normalizeRuntimeExecutablePath(manifest.executablePath)) return null
		const resolvedPath = path.join(dir, executablePath)
		const relative = path.relative(dir, resolvedPath)
		if (relative.startsWith('..') || path.isAbsolute(relative)) return null
		return {manifest, cacheKey, dir, executablePath: resolvedPath, installedAt: typeof parsed.installedAt === 'string' ? parsed.installedAt : ''}
	} catch {
		return null
	}
}

async function isIntact({manifest, executablePath}: InstalledYtDlp): Promise<boolean> {
	try {
		const [stat, sha256] = await Promise.all([fsPromises.lstat(executablePath), sha256ForFile(executablePath)])
		if (!stat.isFile() || stat.size !== manifest.size || sha256 !== manifest.sha256) return false
		if (process.platform !== 'win32') await fsPromises.access(executablePath, fsConstants.X_OK)
		return true
	} catch {
		return false
	}
}

// Newest first.
async function readInstalls(artifactCacheDir: string): Promise<InstalledYtDlp[]> {
	const artifactsDir = path.join(artifactCacheDir, 'artifacts')
	const names = await fsPromises.readdir(artifactsDir).catch((err: unknown) => {
		if (err instanceof Error && 'code' in err && err.code === 'ENOENT') return []
		throw err
	})
	const installs = await Promise.all(names.map(name => readInstall(path.join(artifactsDir, name))))
	return installs.filter(install => install !== null).sort((a, b) => b.installedAt.localeCompare(a.installedAt))
}

/** The installed builds that can run here, newest first, each checked against its SHA-256. */
export async function usableYtDlpInstalls(artifactCacheDir: string): Promise<InstalledYtDlp[]> {
	const platform = runtimeBinaryPlatformFor()
	const arch = runtimeBinaryArchFor()
	if (!platform || !arch) return []
	const usable: InstalledYtDlp[] = []
	for (const install of await readInstalls(artifactCacheDir)) {
		if (install.manifest.platform !== platform || install.manifest.arch !== arch) continue
		// react-doctor-disable-next-line react-doctor/async-await-in-loop -- one ~35 MB file is hashed at a time
		if (await isIntact(install)) usable.push(install)
	}
	return usable
}

export interface PruneYtDlpOptions {
	/** The build that was just proven to run. */
	activePath: string
	/** Every build this session tried or used; a download may still run one. */
	usedPaths: ReadonlySet<string>
	/** Whether a build is on record as having run on this machine. */
	knownToRun: (executablePath: string) => Promise<boolean>
}

/**
 * Deletes installed builds nothing needs any more, with their cached downloads.
 * Kept: the active build, every build this session touched, the newest other
 * one, and the newest other one known to run, so a bad update or a launch with
 * no connection still has a working build on disk.
 */
export async function pruneYtDlpInstalls(artifactCacheDir: string, {activePath, usedPaths, knownToRun}: PruneYtDlpOptions): Promise<string[]> {
	const installs = await readInstalls(artifactCacheDir)
	// An active build from elsewhere says nothing about which of these are old.
	if (!installs.some(install => install.executablePath === activePath)) return []
	const previous = installs.filter(install => install.executablePath !== activePath)
	const keep = new Set([activePath, ...usedPaths, ...previous.slice(0, 1).map(install => install.executablePath)])
	const runs = await Promise.all(previous.map(install => knownToRun(install.executablePath)))
	const lastGood = previous.find((_, index) => runs[index])
	if (lastGood) keep.add(lastGood.executablePath)

	const removed: string[] = []
	for (const install of previous) {
		if (keep.has(install.executablePath)) continue
		try {
			// The program first: Windows refuses to delete one that runs, and then the
			// whole folder stays, with its record, for a later launch.
			// react-doctor-disable-next-line react-doctor/async-await-in-loop -- one folder at a time keeps a locked one from failing the rest
			await fsPromises.rm(install.executablePath, {force: true})
			await fsPromises.rm(install.dir, {recursive: true, force: true})
			await removeCachedArtifact(path.join(artifactCacheDir, 'blobs'), install.cacheKey)
			removed.push(install.dir)
		} catch (err) {
			logger.warn('Could not remove an old yt-dlp yet', {dir: install.dir, error: err instanceof Error ? err.message : String(err)})
		}
	}
	if (removed.length > 0) logger.info('Removed old yt-dlp versions', {count: removed.length})
	return removed
}
