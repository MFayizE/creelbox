import type Electron from 'electron'

// Single source of truth for locked-down BrowserWindow / WebContentsView
// webPreferences across every desktop window (M-134 / TEST-011).

export function mainWindowWebPreferences(opts: {preloadPath: string; backgroundThrottling: boolean; zoomFactor: number; additionalArguments: string[]}): Electron.WebPreferences {
	return {preload: opts.preloadPath, zoomFactor: opts.zoomFactor, contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: opts.backgroundThrottling, additionalArguments: opts.additionalArguments}
}

export function exploreViewWebPreferences(opts: {session: Electron.Session; isPackaged: boolean}): Electron.WebPreferences {
	return {session: opts.session, sandbox: true, contextIsolation: true, nodeIntegration: false, devTools: !opts.isPackaged, backgroundThrottling: true}
}

export function exploreSessionWindowWebPreferences(session: Electron.Session): Electron.WebPreferences {
	return {session, sandbox: true, contextIsolation: true, nodeIntegration: false}
}

export function hiddenTokenWindowWebPreferences(session: Electron.Session): Electron.WebPreferences {
	return {session, sandbox: true, nodeIntegration: false, contextIsolation: true}
}
