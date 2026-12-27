import path from 'node:path'

// Windows looks for a program named without a folder in the starting process's
// own folder first. yt-dlp runs in the download folder and starts its helpers
// that way, so an `rtmpdump.exe` saved there would run. This name, honoured by
// every process that inherits it, takes that folder out of the search.
export function hardenProgramSearch(env: NodeJS.ProcessEnv, platform: NodeJS.Platform = process.platform): void {
	if (platform === 'win32') env.NoDefaultCurrentDirectoryInExePath = '1'
}

// Resolves a Windows system binary inside %SystemRoot%\System32 so child
// processes never search CWD or untrusted PATH entries by bare name (M-214).
export function windowsSystemTool(exeName: string): string {
	const raw = process.env.SystemRoot
	const root = raw !== undefined && raw.length > 0 ? raw : 'C:\\Windows'
	return path.win32.join(root, 'System32', exeName)
}
