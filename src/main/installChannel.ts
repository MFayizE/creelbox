import fs from 'node:fs'
import path from 'node:path'
import type {InstallChannel} from '@shared/types.js'

// WinGet runs the same NSIS installer as a direct download, into the same
// folder. Its manifest passes --winget, and build/installer.nsh then leaves
// this file beside the executable on that install and on every later update,
// in-app ones included, until the app is uninstalled.
export const WINGET_MARKER_FILE = 'installed-by-winget'

// Detect at runtime; appName is a parameter so the module is testable without
// electron and so the app name lives in one place (package.json via app.getName()).
export function detectInstallChannel(appName: string): InstallChannel {
	const exec = process.execPath

	if (process.platform === 'linux' && fs.existsSync('/.flatpak-info')) {
		return 'flatpak'
	}

	if (process.platform === 'win32') {
		const portableFile = process.env.PORTABLE_EXECUTABLE_FILE
		if ((portableFile && isScoopExecutablePath(portableFile)) || isScoopExecutablePath(exec)) {
			return 'scoop'
		}
		// electron-builder's portable target sets PORTABLE_EXECUTABLE_FILE in the
		// child process env; portable installs cannot self-update via NSIS.
		if (portableFile) {
			return 'portable'
		}
		if (fs.existsSync(path.win32.join(path.win32.dirname(exec), WINGET_MARKER_FILE))) {
			return 'winget'
		}
		return 'direct'
	}

	if (process.platform === 'darwin') {
		if (exec.startsWith('/Applications/') && hasHomebrewCask(appName)) {
			return 'homebrew'
		}
		return 'direct'
	}

	// Linux, past the Flatpak check: an AppImage or the tar.gz.
	return runsFromOwnAppImage(exec) ? 'appimage' : 'tarball'
}

function isScoopExecutablePath(candidate: string): boolean {
	const lower = candidate.toLowerCase()
	if (lower.includes('\\scoop\\apps\\') || lower.includes('\\programdata\\scoop\\apps\\')) {
		return true
	}
	const dir = path.win32.dirname(candidate)
	if (!dir || dir === candidate) return false
	return fs.existsSync(path.win32.join(dir, 'manifest.json')) && fs.existsSync(path.win32.join(dir, 'install.json'))
}

function hasHomebrewCask(appName: string): boolean {
	const prefixes = new Set<string>(['/opt/homebrew', '/usr/local'])
	const envPrefix = process.env.HOMEBREW_PREFIX
	if (envPrefix && path.posix.isAbsolute(envPrefix)) {
		prefixes.add(envPrefix.replace(/\/+$/, ''))
	}
	for (const entry of (process.env.PATH ?? '').split(':')) {
		if (!entry || !path.posix.isAbsolute(entry)) continue
		if (path.posix.basename(entry) === 'bin' && fs.existsSync(path.posix.join(entry, 'brew'))) {
			prefixes.add(path.posix.dirname(entry))
		}
	}
	for (const prefix of prefixes) {
		if (fs.existsSync(path.posix.join(prefix, 'Caskroom', appName))) return true
	}
	return false
}

// The AppImage runtime sets APPIMAGE (its file) and APPDIR (where that file is
// mounted or extracted), and every program started from it inherits both. They
// describe this process only when it runs from inside that folder; otherwise
// APPIMAGE names another program's file, which an update would overwrite.
function runsFromOwnAppImage(exec: string): boolean {
	const {APPIMAGE: appImage, APPDIR: appDir} = process.env
	if (!appImage || !appDir || !path.posix.isAbsolute(appDir)) return false
	const inside = path.posix.relative(realPathOrSame(appDir), realPathOrSame(exec))
	return inside !== '' && inside !== '..' && !inside.startsWith('../')
}

// The runtime builds APPDIR from TMPDIR without resolving links, while the
// kernel reports the executable's path with them resolved.
function realPathOrSame(file: string): string {
	try {
		return fs.realpathSync(file)
	} catch {
		return file
	}
}
