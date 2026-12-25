import {readdir, rm, stat} from 'node:fs/promises'
import path from 'node:path'
import log from 'electron-log/main.js'

const logger = log.scope('portable-unpack-cleanup')
const DEFAULT_MIN_AGE_MS = 5 * 60 * 1000

export interface PortableCleanupOptions {
	execPath?: string
	portableExecutableFile?: string
	platform?: NodeJS.Platform
	now?: number
	minAgeMs?: number
}

// With `portable.unpackDirName: true`, each launch of the Windows portable /
// Scoop executable unpacks into its own unique folder under %TEMP% so a second
// launch never deletes files of the running instance (M-206). If a previous
// process crashed before its outer stub could delete its unpack folder, sweep
// stale sibling Creelbox unpack directories on the next clean start.
export async function cleanupStalePortableUnpackDirs(options: PortableCleanupOptions = {}): Promise<string[]> {
	const platform = options.platform ?? process.platform
	const portableFile = options.portableExecutableFile ?? process.env.PORTABLE_EXECUTABLE_FILE
	if (platform !== 'win32' || !portableFile) return []

	const execPath = options.execPath ?? process.execPath
	const currentUnpackDir = path.dirname(execPath)
	const tempParent = path.dirname(currentUnpackDir)
	const currentName = path.basename(currentUnpackDir).toLowerCase()
	const exeName = path.basename(execPath)
	if (!tempParent || tempParent === currentUnpackDir || !exeName) return []

	const now = options.now ?? Date.now()
	const minAgeMs = options.minAgeMs ?? DEFAULT_MIN_AGE_MS
	const removed: string[] = []

	let entries: string[]
	try {
		entries = await readdir(tempParent)
	} catch {
		return []
	}

	for (const entry of entries) {
		if (entry.toLowerCase() === currentName) continue
		const candidate = path.join(tempParent, entry)
		try {
			const dirStat = await stat(candidate)
			if (!dirStat.isDirectory()) continue
			if (now - dirStat.mtimeMs < minAgeMs) continue
			// Fingerprint as a Creelbox portable unpack directory before removing:
			// must contain both the Creelbox executable and `resources/app.asar`.
			await stat(path.join(candidate, exeName))
			await stat(path.join(candidate, 'resources', 'app.asar'))
			await rm(candidate, {recursive: true, force: true})
			removed.push(candidate)
		} catch {
			// Skip unrelated folders and any folder locked by another running copy.
		}
	}

	if (removed.length > 0) {
		logger.info('Removed stale portable unpack directories', {count: removed.length})
	}
	return removed
}

export function schedulePortableUnpackCleanup(): void {
	if (process.platform !== 'win32' || !process.env.PORTABLE_EXECUTABLE_FILE) return
	void cleanupStalePortableUnpackDirs().catch(err => {
		logger.warn('Portable unpack cleanup failed', err instanceof Error ? err.message : String(err))
	})
}
