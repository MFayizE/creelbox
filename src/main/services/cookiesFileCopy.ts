import {chmod, copyFile, lstat, mkdtemp, readdir, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {basename, join} from 'node:path'
import log from 'electron-log/main.js'

const logger = log.scope('cookies')

// The folder name carries the id of the process that made it, so the next start
// can tell a copy a crash left behind from one another Creelbox still uses.
const COPY_DIR_PREFIX = 'creelbox-cookies-'
const COPY_DIR = /^creelbox-cookies-(?:(\d+)-)?[A-Za-z0-9]{6}$/
// Versions up to 1.0.2 wrote no id, and an id can belong to another program by
// now. No single yt-dlp run lasts this long.
const COPY_MAX_AGE_MS = 24 * 60 * 60 * 1000

export interface CookiesFileCopyFailure {
	ok: false
	reason: 'missing' | 'unreadable'
	code: string | null
}
export type CookiesFileCopyResult<T> = {ok: true; value: T} | CookiesFileCopyFailure

export const COOKIES_FILE_NOT_FOUND_MESSAGE = 'Cookies file not found'
export const COOKIES_FILE_UNREADABLE_MESSAGE = 'Cookies file could not be read'

function fsErrorCode(error: unknown): string | null {
	return error instanceof Error && 'code' in error && typeof error.code === 'string' ? error.code : null
}

/**
 * Copies the user's Netscape cookies file into a private temporary directory
 * for a single yt-dlp run so yt-dlp never overwrites the original file on exit.
 * The temporary directory is always removed once `fn` settles.
 */
export async function withPrivateCookiesFileCopy<T>(sourcePath: string, fn: (copyPath: string) => Promise<T>): Promise<CookiesFileCopyResult<T>> {
	let dir: string | null = null
	try {
		dir = await mkdtemp(join(tmpdir(), `${COPY_DIR_PREFIX}${process.pid}-`))
		await chmod(dir, 0o700).catch(() => undefined)
		const copyPath = join(dir, basename(sourcePath) || 'cookies.txt')
		await copyFile(sourcePath, copyPath)
		await chmod(copyPath, 0o600).catch(() => undefined)
		return {ok: true, value: await fn(copyPath)}
	} catch (error) {
		const code = fsErrorCode(error)
		if (code === 'ENOENT' || code === 'ENOTDIR') return {ok: false, reason: 'missing', code}
		if (dir !== null && copyErrorHappenedBeforeFn(error)) return {ok: false, reason: 'unreadable', code}
		throw error
	} finally {
		if (dir !== null) await rm(dir, {recursive: true, force: true}).catch(() => undefined)
	}
}

function copyErrorHappenedBeforeFn(error: unknown): boolean {
	return error instanceof Error && 'syscall' in error && (error.syscall === 'copyfile' || error.syscall === 'open' || error.syscall === 'mkdtemp')
}

function isAlive(pid: number): boolean {
	try {
		process.kill(pid, 0)
		return true
	} catch (error) {
		// EPERM: it runs, as another user.
		return fsErrorCode(error) !== 'ESRCH'
	}
}

/**
 * Deletes the copies a crashed session left in the temp folder. Call it at start,
 * before the first run: a copy that names this process is then an older one's.
 * Never rejects.
 */
export async function sweepCookiesFileCopies(now = Date.now()): Promise<void> {
	const names = await readdir(tmpdir()).catch(() => [])
	let swept = 0
	for (const name of names) {
		const match = COPY_DIR.exec(name)
		if (!match) continue
		const dir = join(tmpdir(), name)
		const pid = match[1] === undefined ? null : Number(match[1])
		const ownerGone = pid !== null && (pid === process.pid || !isAlive(pid))
		try {
			if (!ownerGone && now - (await lstat(dir)).mtimeMs <= COPY_MAX_AGE_MS) continue
			await rm(dir, {recursive: true, force: true, maxRetries: 2, retryDelay: 100})
			swept += 1
		} catch (error) {
			// Code only: the message holds the path.
			logger.warn('a copy of the cookies file could not be deleted', {code: fsErrorCode(error)})
		}
	}
	if (swept > 0) logger.info('deleted copies of the cookies file from an earlier session', {count: swept})
}
