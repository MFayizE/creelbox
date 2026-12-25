import type {Session} from 'electron'

// Electron grants a page every permission it asks for unless told otherwise. The
// app's own page needs two: Paste in the URL field reads the clipboard, and the
// Copy buttons write to it. Everything else goes through main and asks nothing.
const GRANTED: ReadonlySet<string> = new Set(['clipboard-read', 'clipboard-sanitized-write'])

export function restrictMainWindowPermissions(session: Pick<Session, 'setPermissionRequestHandler' | 'setPermissionCheckHandler'>): void {
	session.setPermissionRequestHandler((_webContents, permission, callback) => callback(GRANTED.has(permission)))
	// Chromium asks the request handler for both clipboard calls, never this one.
	session.setPermissionCheckHandler(() => false)
}
