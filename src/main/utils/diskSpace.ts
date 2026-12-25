import {readdir, stat, statfs} from 'node:fs/promises'
import path from 'node:path'

export interface DiskSpaceResult {
	ok: boolean
	freeBytes: number | undefined
	requiredBytes: number | undefined
	// Distinguishes "checked and passed/failed" from "couldn't check" (statfs
	// threw — bad path, NFS unmount, EACCES). Callers that treat absence of
	// `error` as truth get a real verdict; callers that need to be lenient
	// (post-hoc disk probe in DownloadService) can still inspect `error` and
	// decide what to do.
	// Optional warning when the target filesystem imposes a file-size ceiling
	// (for example FAT32 drives cannot store files larger than 4 GB; M-193).
	fileSystemLimitWarning?: string
	error?: string
}

const DEFAULT_MIN_FREE_BYTES = 200 * 1024 * 1024
// Linux MSDOS_SUPER_MAGIC (shared by FAT12/FAT16/FAT32 via statfs `type`).
const MSDOS_SUPER_MAGIC = 0x4d44
export const FAT32_MAX_FILE_BYTES = 4 * 1024 * 1024 * 1024 - 1
export const FAT32_LIMIT_WARNING = 'This drive cannot hold files larger than 4 GB.'

async function statfsWalkUp(dir: string): Promise<{bavail: number; bsize: number; type?: number}> {
	let current = dir
	while (true) {
		try {
			return await statfs(current)
		} catch (err) {
			const code = (err as NodeJS.ErrnoException).code
			if (code !== 'ENOENT' && code !== 'ENOTDIR') throw err
			const parent = path.dirname(current)
			if (parent === current) throw err
			current = parent
		}
	}
}

export async function directorySizeBytes(dir: string): Promise<number> {
	let total = 0
	let entries: string[]
	try {
		entries = await readdir(dir)
	} catch {
		return 0
	}
	for (const name of entries) {
		const full = path.join(dir, name)
		try {
			const info = await stat(full)
			if (info.isFile()) total += info.size
			else if (info.isDirectory()) total += await directorySizeBytes(full)
		} catch {
			// Best-effort: ignore entries removed or unreadable mid-scan.
		}
	}
	return total
}

export async function checkDiskSpace(dir: string, expectedBytes: number | undefined, marginFactor = 1.5, minFreeBytes = DEFAULT_MIN_FREE_BYTES, existingBytes = 0): Promise<DiskSpaceResult> {
	const remainingBytes = expectedBytes !== undefined ? Math.max(0, expectedBytes - Math.max(0, existingBytes)) : undefined
	const requiredBytes = remainingBytes !== undefined ? Math.max(remainingBytes * marginFactor, minFreeBytes) : minFreeBytes

	try {
		const stats = await statfsWalkUp(dir)
		const freeBytes = stats.bavail * stats.bsize
		const fileSystemLimitWarning = stats.type === MSDOS_SUPER_MAGIC && expectedBytes !== undefined && expectedBytes > FAT32_MAX_FILE_BYTES ? FAT32_LIMIT_WARNING : undefined
		return {ok: freeBytes >= requiredBytes, freeBytes, requiredBytes, ...(fileSystemLimitWarning ? {fileSystemLimitWarning} : {})}
	} catch (err) {
		const error = err instanceof Error ? err.message : String(err)
		return {ok: false, freeBytes: undefined, requiredBytes, error}
	}
}
