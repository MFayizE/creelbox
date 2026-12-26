import fsPromises from 'node:fs/promises'
import {setTimeout as sleep} from 'node:timers/promises'

const TRANSIENT_WIN32_RENAME_CODES = new Set(['EPERM', 'EACCES', 'EBUSY'])
const DEFAULT_MAX_WAIT_MS = 2_000
const INITIAL_DELAY_MS = 50
const MAX_DELAY_MS = 250

export interface RenameWithRetryOptions {
	platform?: NodeJS.Platform
	maxWaitMs?: number
	renameFn?: (from: string, to: string) => Promise<void>
	sleepFn?: (ms: number) => Promise<void>
	nowFn?: () => number
}

// On Windows, AV scanners and indexers briefly hold open handles on freshly
// unpacked executables, causing atomic directory renames to fail with
// EPERM / EACCES / EBUSY for a fraction of a second (M-229).
export async function renameWithRetry(from: string, to: string, options: RenameWithRetryOptions = {}): Promise<void> {
	const platform = options.platform ?? process.platform
	const rename = options.renameFn ?? ((src, dest) => fsPromises.rename(src, dest))
	if (platform !== 'win32') {
		await rename(from, to)
		return
	}

	const maxWaitMs = options.maxWaitMs ?? DEFAULT_MAX_WAIT_MS
	const wait = options.sleepFn ?? (ms => sleep(ms))
	const now = options.nowFn ?? Date.now
	const startedAt = now()
	let delayMs = INITIAL_DELAY_MS

	for (;;) {
		try {
			await rename(from, to)
			return
		} catch (err) {
			const code = (err as NodeJS.ErrnoException).code
			const elapsed = now() - startedAt
			if (!code || !TRANSIENT_WIN32_RENAME_CODES.has(code) || elapsed >= maxWaitMs) {
				throw err
			}
			const remaining = Math.max(1, maxWaitMs - elapsed)
			await wait(Math.min(delayMs, remaining))
			delayMs = Math.min(delayMs * 2, MAX_DELAY_MS)
		}
	}
}
