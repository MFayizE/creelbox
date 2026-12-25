import path from 'node:path'

// Resolves a Windows system binary inside %SystemRoot%\System32 so child
// processes never search CWD or untrusted PATH entries by bare name (M-214).
export function windowsSystemTool(exeName: string): string {
	const raw = process.env.SystemRoot
	const root = raw !== undefined && raw.length > 0 ? raw : 'C:\\Windows'
	return path.win32.join(root, 'System32', exeName)
}
