import {randomUUID} from 'node:crypto'
import fs from 'node:fs'
import fsPromises from 'node:fs/promises'
import path from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import log from 'electron-log/main.js'
import type {DependencyFailureKind} from '@shared/schemas.js'
import {DownloadIntegrityError, DownloadSizeMismatchError, DownloadStalledError} from './BinaryDownloader.js'

export type ArtifactErrorCode = 'UNSUPPORTED_PLATFORM' | 'NETWORK' | 'TIMEOUT' | 'CANCELLED' | 'CHECKSUM' | 'SIZE_MISMATCH' | 'EXTRACTION' | 'ARCHIVE_SECURITY' | 'EXECUTABLE_MISSING' | 'PERMISSION' | 'DISK' | 'LOCK' | 'INTERNAL'

export class ArtifactMaterializeError extends Error {
	constructor(
		readonly code: ArtifactErrorCode,
		message: string,
		readonly cause?: unknown
	) {
		super(message)
		this.name = 'ArtifactMaterializeError'
	}
}

const LOCK_POLL_MS = 200
const DEFAULT_LOCK_TIMEOUT_MS = 120_000
const OWNERLESS_LOCK_STALE_MS = 5_000
const MAX_LOCK_AGE_MS = 30 * 60 * 1000
const LOCK_HEARTBEAT_MS = 60_000

const logger = log.scope('artifact-install')
// In-memory record of lock directories genuinely held by this process.
// In Flatpak (and after restarts), a new process can receive the same PID as
// a crashed predecessor; checking this set treats an unheld self-PID lock as stale (M-066).
const heldLocks = new Set<string>()

interface LockOwner {
	pid: number
	token?: string
	createdAt?: string
}

export function abortError(signal: AbortSignal | undefined): ArtifactMaterializeError {
	const message = signal?.reason instanceof Error ? signal.reason.message : 'Cancelled'
	return new ArtifactMaterializeError('CANCELLED', message, signal?.reason)
}

function parseLockOwner(raw: string): LockOwner | null {
	try {
		const parsed = JSON.parse(raw) as Partial<LockOwner>
		const pid = parsed.pid
		if (typeof pid !== 'number' || !Number.isInteger(pid) || pid <= 0) return null
		return {pid, token: typeof parsed.token === 'string' ? parsed.token : undefined, createdAt: typeof parsed.createdAt === 'string' ? parsed.createdAt : undefined}
	} catch {
		return null
	}
}

function processExists(pid: number): boolean {
	try {
		process.kill(pid, 0)
		return true
	} catch (err) {
		const code = (err as NodeJS.ErrnoException).code
		return code !== 'ESRCH'
	}
}

async function ownerlessLockIsOld(lockDir: string): Promise<boolean> {
	try {
		const stat = await fsPromises.stat(lockDir)
		return Date.now() - stat.mtimeMs > OWNERLESS_LOCK_STALE_MS
	} catch {
		return true
	}
}

async function staleLockReason(lockDir: string): Promise<string | null> {
	const ownerPath = path.join(lockDir, 'owner.json')
	try {
		const owner = parseLockOwner(await fsPromises.readFile(ownerPath, 'utf8'))
		if (!owner) return (await ownerlessLockIsOld(lockDir)) ? 'invalid-owner' : null
		if (owner.pid === process.pid && !heldLocks.has(lockDir)) return 'unheld-self-pid'
		if (owner.createdAt) {
			const createdMs = Date.parse(owner.createdAt)
			if (Number.isFinite(createdMs) && Date.now() - createdMs > MAX_LOCK_AGE_MS) {
				return `expired-age:${owner.createdAt}`
			}
		}
		return processExists(owner.pid) ? null : `dead-owner:${owner.pid}`
	} catch (err) {
		if ((err as NodeJS.ErrnoException).code === 'ENOENT') return (await ownerlessLockIsOld(lockDir)) ? 'missing-owner' : null
		throw err
	}
}

/** Releases any artifact lock directories still tracked as held by this process (called on quit). */
export function releaseAllHeldArtifactLocksSync(): void {
	for (const lockDir of heldLocks) {
		heldLocks.delete(lockDir)
		try {
			fs.rmSync(lockDir, {recursive: true, force: true})
		} catch {
			// Best-effort during shutdown.
		}
	}
}

export function pathInside(root: string, target: string): boolean {
	const relative = path.relative(root, target)
	return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative))
}

export function artifactErrorToDependencyFailureKind(err: unknown): DependencyFailureKind {
	if (!(err instanceof ArtifactMaterializeError)) return 'download_failed'
	switch (err.code) {
		case 'CHECKSUM':
		case 'SIZE_MISMATCH':
			return 'hash_failed'
		case 'EXTRACTION':
		case 'ARCHIVE_SECURITY':
		case 'EXECUTABLE_MISSING':
			return 'extract_failed'
		case 'PERMISSION':
			return 'permission_denied'
		// TIMEOUT is a download that stalled or ran past its limit: the network.
		case 'TIMEOUT':
			return 'download_stalled'
		case 'LOCK':
			return 'timeout'
		case 'CANCELLED':
		case 'NETWORK':
		case 'DISK':
		case 'UNSUPPORTED_PLATFORM':
		case 'INTERNAL':
			return 'download_failed'
	}
}

export async function withArtifactLock<T>(cacheRoot: string, cacheKey: string, signal: AbortSignal | undefined, lockTimeoutMs: number | undefined, run: () => Promise<T>): Promise<T> {
	const lockDir = path.join(cacheRoot, 'locks', cacheKey)
	const ownerPath = path.join(lockDir, 'owner.json')
	const token = randomUUID()
	const startedAt = Date.now()
	await fsPromises.mkdir(path.dirname(lockDir), {recursive: true})
	while (true) {
		if (signal?.aborted) throw abortError(signal)
		try {
			await fsPromises.mkdir(lockDir)
			await fsPromises.writeFile(ownerPath, JSON.stringify({pid: process.pid, token, createdAt: new Date().toISOString()}))
			heldLocks.add(lockDir)
			break
		} catch (err) {
			const code = (err as NodeJS.ErrnoException).code
			// A cache folder it may not write is a permission problem, not a wait.
			if (code === 'EACCES' || code === 'EPERM' || code === 'EROFS') throw new ArtifactMaterializeError('PERMISSION', `Could not create artifact lock: ${String(err)}`, err)
			if (code !== 'EEXIST') throw new ArtifactMaterializeError('LOCK', `Could not acquire artifact lock: ${String(err)}`, err)
			const reason = await staleLockReason(lockDir)
			if (reason) {
				logger.warn('Removing stale artifact lock', {cacheKey, reason})
				await fsPromises.rm(lockDir, {recursive: true, force: true})
				continue
			}
			if (Date.now() - startedAt > (lockTimeoutMs ?? DEFAULT_LOCK_TIMEOUT_MS)) throw new ArtifactMaterializeError('LOCK', `Timed out waiting for artifact lock ${cacheKey}`)
			await sleep(LOCK_POLL_MS, undefined, {signal}).catch((err: unknown) => {
				throw signal?.aborted ? abortError(signal) : err
			})
		}
	}

	// Refresh owner.json periodically so a legitimately slow download never crosses MAX_LOCK_AGE_MS.
	const heartbeat = setInterval(() => {
		if (!heldLocks.has(lockDir)) return
		void fsPromises.writeFile(ownerPath, JSON.stringify({pid: process.pid, token, createdAt: new Date().toISOString()})).catch(() => undefined)
	}, LOCK_HEARTBEAT_MS)
	heartbeat.unref()

	try {
		return await run()
	} finally {
		clearInterval(heartbeat)
		heldLocks.delete(lockDir)
		await fsPromises.rm(lockDir, {recursive: true, force: true})
	}
}

// Turns a failed artifact download into the error the resolver reports.
export function downloadErrorToArtifactError(label: string, expectedSize: number, err: unknown, signal?: AbortSignal): ArtifactMaterializeError {
	if (err instanceof ArtifactMaterializeError) return err
	if (signal?.aborted) return abortError(signal)
	if (err instanceof DownloadIntegrityError) return new ArtifactMaterializeError('CHECKSUM', `${label} checksum mismatch`, err)
	if (err instanceof DownloadSizeMismatchError) return new ArtifactMaterializeError('SIZE_MISMATCH', `${label} size mismatch. Expected ${expectedSize}, got ${err.actualSize ?? 'unknown'}`, err)
	if (err instanceof DownloadStalledError) return new ArtifactMaterializeError('TIMEOUT', err.message, err)
	return new ArtifactMaterializeError('NETWORK', `All artifact URLs failed for ${label}`, err)
}
