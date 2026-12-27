import fs from 'node:fs'
import {open, readFile, rename, unlink} from 'node:fs/promises'
import path from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import log from 'electron-log/main.js'

// Keeps the files the user cannot make again (the queue, the settings) through a
// power cut or a crash: a damaged file moves aside instead of being replaced by
// an empty one, and the last good copy takes its place.

const logger = log.scope('storage')

const TRANSIENT_LOCK_CODES = new Set(['EBUSY', 'EPERM', 'EACCES'])
const LOCK_RETRY_DELAYS_MS: readonly number[] = [25, 50, 100, 200, 400]
// A start that gives up shows an empty app, so a read waits longer than a save.
const READ_LOCK_TIMEOUT_MS = 3_000

type Usable<T> = (value: unknown) => value is T

// `lost`: damaged, with no good copy. The damaged file is still there, set aside.
export type GuardedJson<T> = {kind: 'missing'} | {kind: 'read'; value: T; text: string} | {kind: 'lost'}

export function errorCode(error: unknown): string {
	if (!(error instanceof Error)) return 'unknown'
	return 'code' in error && typeof error.code === 'string' ? error.code : error.name
}

export async function retryWhileLocked<T>(run: () => Promise<T>): Promise<T> {
	for (const waitMs of LOCK_RETRY_DELAYS_MS) {
		try {
			return await run()
		} catch (error) {
			if (!TRANSIENT_LOCK_CODES.has(errorCode(error))) throw error
		}
		await delay(waitMs)
	}
	return run()
}

// Tries again, without letting go of the thread, while a virus scanner holds the
// file: only for the start, before the window, where nothing else can go on anyway.
function retryAtStart<T>(run: () => T): T {
	const deadline = Date.now() + READ_LOCK_TIMEOUT_MS
	for (;;) {
		try {
			return run()
		} catch (error) {
			if (!TRANSIENT_LOCK_CODES.has(errorCode(error)) || Date.now() >= deadline) throw error
		}
	}
}

// Null when there is no such file.
function readText(filePath: string): string | null {
	try {
		return retryAtStart(() => fs.readFileSync(filePath, 'utf8'))
	} catch (error) {
		if (errorCode(error) === 'ENOENT') return null
		throw error
	}
}

function parse<T>(text: string | null, usable: Usable<T>): {value: T; text: string} | null {
	if (text === null) return null
	try {
		const value: unknown = JSON.parse(text)
		return usable(value) ? {value, text} : null
	} catch {
		return null
	}
}

function goodCopyPath(filePath: string): string {
	return `${filePath}.bak`
}

// `queue.json` becomes `queue.corrupt-2026-12-27T06-50-01-123Z.json`.
export function setAside(filePath: string): void {
	const {dir, name, ext} = path.parse(filePath)
	const kept = `${name}.corrupt-${new Date().toISOString().replaceAll(/[:.]/g, '-')}${ext}`
	fs.renameSync(filePath, path.join(dir, kept))
	logger.error('A file could not be read and was set aside', {file: path.basename(filePath), kept})
}

// Throws when the file is there and cannot be read at all, so that no caller
// takes it for an empty one.
export function readGuardedJson<T>(filePath: string, usable: Usable<T>): GuardedJson<T> {
	const text = readText(filePath)
	if (text === null) return {kind: 'missing'}
	const read = parse(text, usable)
	if (read) return {kind: 'read', ...read}

	retryAtStart(() => setAside(filePath))
	const copy = goodCopyPath(filePath)
	const restored = parse(readText(copy), usable)
	if (!restored) return {kind: 'lost'}
	fs.copyFileSync(copy, filePath)
	logger.warn('The last good copy of a damaged file was restored', {file: path.basename(filePath)})
	return {kind: 'read', ...restored}
}

// Flushed to the disk: a rename can reach it before the data does, and a power
// cut in between leaves a file full of zero bytes under the final name.
export async function writeFlushed(filePath: string, text: string): Promise<void> {
	const handle = await open(filePath, 'w', 0o600)
	try {
		await handle.writeFile(text, 'utf8')
		await handle.sync()
	} finally {
		await handle.close()
	}
}

// Best effort: a copy that fails never stops the save it comes before.
export async function keepGoodCopy<T>(filePath: string, usable: Usable<T>): Promise<void> {
	const copy = goodCopyPath(filePath)
	const tmpPath = `${copy}.tmp`
	try {
		const text = await readFile(filePath, 'utf8')
		if (!parse(text, usable)) return
		await writeFlushed(tmpPath, text)
		await retryWhileLocked(() => rename(tmpPath, copy))
	} catch (error) {
		if (errorCode(error) === 'ENOENT') return
		await unlink(tmpPath).catch(() => undefined)
		logger.warn('The good copy of a file could not be written', {file: path.basename(filePath), code: errorCode(error)})
	}
}
