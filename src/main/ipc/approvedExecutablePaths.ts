import path from 'node:path'

const approvedPaths = new Set<string>()

/**
 * Validates that a candidate executable path is a local, absolute, non-UNC
 * path with no embedded null bytes.
 */
export function isValidLocalExecutablePath(value: string): boolean {
	if (!value || value.trim().length === 0) return false
	if (value.includes('\0')) return false
	if (value.startsWith('\\\\') || value.startsWith('//')) return false
	return path.isAbsolute(value)
}

/**
 * Records a path chosen by the user through the main-process native file dialog.
 * Returns false and ignores the path if it fails local absolute path checks.
 */
export function approveExecutablePath(filePath: string): boolean {
	if (!isValidLocalExecutablePath(filePath)) return false
	approvedPaths.add(path.resolve(filePath))
	return true
}

/**
 * True only when `filePath` is a valid local absolute path previously returned
 * by `dialog:chooseExecutable` in this session.
 */
export function isApprovedExecutablePath(filePath: string): boolean {
	if (!isValidLocalExecutablePath(filePath)) return false
	return approvedPaths.has(path.resolve(filePath))
}

export function clearApprovedExecutablePathsForTests(): void {
	approvedPaths.clear()
}
