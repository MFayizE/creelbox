import {execFile} from 'node:child_process'
import {promisify} from 'node:util'

const execFileAsync = promisify(execFile)
const DBUS_PROBE_TIMEOUT_MS = 1_500
const TRAY_BUS_NAME = 'org.kde.StatusNotifierWatcher'

export type DbusExecFn = (file: string, args: readonly string[], options: {timeout: number}) => Promise<{stdout: string}>

// Linux tray icons are rendered by the session's org.kde.StatusNotifierWatcher
// service. Stock GNOME without an AppIndicator extension has no owner for that
// name, so Electron's Tray constructor succeeds silently while no icon appears.
// Probe the session bus before hiding the window into an invisible tray (M-071).
export async function hasLinuxStatusNotifierWatcher(options: {platform?: NodeJS.Platform; exec?: DbusExecFn} = {}): Promise<boolean> {
	const platform = options.platform ?? process.platform
	if (platform !== 'linux') return true
	const run = options.exec ?? ((file, args, opts) => execFileAsync(file, [...args], opts))
	try {
		const {stdout} = await run('dbus-send', ['--session', '--print-reply', '--dest=org.freedesktop.DBus', '/org/freedesktop/DBus', 'org.freedesktop.DBus.NameHasOwner', `string:${TRAY_BUS_NAME}`], {timeout: DBUS_PROBE_TIMEOUT_MS})
		return /\bboolean\s+true\b/i.test(stdout)
	} catch {
		return false
	}
}
