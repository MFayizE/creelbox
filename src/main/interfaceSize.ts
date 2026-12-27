import type {BrowserWindow} from 'electron'

// The interface size is the window's own zoom, not CSS zoom: only then do
// viewport units, media queries and `matchMedia` follow it. With CSS zoom the
// page grew taller than the window, and dialogs and menus ran off screen.
export function applyInterfaceSize(window: BrowserWindow, zoom: number): void {
	if (window.isDestroyed()) return
	window.webContents.setZoomFactor(zoom)
}

// Chromium remembers a zoom per page address and puts it back on every load, so
// the saved size is applied after each one.
export function keepInterfaceSize(window: BrowserWindow, zoom: () => number): void {
	window.webContents.on('dom-ready', () => applyInterfaceSize(window, zoom()))
}
