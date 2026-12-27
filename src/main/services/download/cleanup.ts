// Filesystem cleanup helpers for download lifecycle. Pure FS ops, no
// orchestration state — owned by DownloadService and PhaseExecutor via
// callbacks on the PhaseContext.

import {rm, rmdir} from 'node:fs/promises'
import {basename, dirname, isAbsolute, relative, resolve, sep} from 'node:path'
import log from 'electron-log/main.js'

const logger = log.scope('downloads')

// The per-output-directory folder that holds one scratch directory per job.
// Owned here because both the writer (VideoPhase) and the sweepers key off it.
export const TEMP_DIR_NAME = '.creelbox-temp'

/**
 * Verifies a temp directory is an immediate child of `.creelbox-temp` (and contained
 * inside `outputDir` when known) before recursive removal runs.
 */
export function isContainedTempDir(tempDir: string, outputDir?: string): boolean {
	if (!tempDir.trim()) return false
	const resolvedTemp = resolve(tempDir)
	const parent = dirname(resolvedTemp)
	if (basename(parent) !== TEMP_DIR_NAME) return false
	if (outputDir === undefined) return true
	if (!outputDir.trim()) return false
	const expectedParent = resolve(outputDir, TEMP_DIR_NAME)
	if (parent !== expectedParent) return false
	const rel = relative(expectedParent, resolvedTemp)
	return rel !== '' && rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel)
}

// Recursively remove a tempDir and its parent (.creelbox-temp) iff the parent
// becomes empty. Logs at WARN if the tempDir itself can't be removed; benign
// failures on the parent (ENOTEMPTY/ENOENT/EPERM) are silent.
export async function cleanupTempDirByPath(tempDir: string, outputDir?: string): Promise<void> {
	if (!isContainedTempDir(tempDir, outputDir)) {
		logger.warn('cleanupTempDir — blocked outside .creelbox-temp boundary', {tempDir, outputDir: outputDir ?? null})
		return
	}
	try {
		// On Windows a virus scanner or the indexer can hold a file for a moment.
		await rm(tempDir, {recursive: true, force: true, maxRetries: 5, retryDelay: 200})
		logger.info('cleanupTempDir — removed', {tempDir})
	} catch {
		logger.warn('cleanupTempDir — failed to remove', {tempDir})
		return
	}
	const parent = dirname(tempDir)
	try {
		await rmdir(parent)
		logger.info('cleanupTempDir — removed parent', {parent})
	} catch (err) {
		const code = (err as NodeJS.ErrnoException).code
		if (code !== 'ENOTEMPTY' && code !== 'ENOENT' && code !== 'EPERM') {
			logger.warn('cleanupTempDir — parent rmdir failed', {parent, code})
		}
	}
}
