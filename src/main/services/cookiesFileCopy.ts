import {chmod, copyFile, mkdtemp, rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {basename, join} from 'node:path'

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
		dir = await mkdtemp(join(tmpdir(), 'creelbox-cookies-'))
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
