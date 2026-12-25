// Decision functions for main-window lifecycle events, and the one way to bring
// the window forward. No electron imports — index.ts passes the window in.

import {closeBehaviorSchema, type CloseBehavior} from '@shared/schemas.js'

export type CloseAction =
	| 'allow' // let the window close normally (no downloads running)
	| 'hide' // minimize to tray
	| 'minimize' // minimize to taskbar when Linux has no tray service (M-071)
	| 'quit-direct' // quit immediately (no active downloads to warn about)
	| 'warn-and-quit' // show "active downloads" warning before quitting
	| 'ask-tray' // show first-time "close to tray?" dialog

export interface DecideCloseOpts {
	platform: NodeJS.Platform
	hasTray: boolean
	closeBehavior: CloseBehavior
	runningCount: number
}

// SettingsStore reads electron-store without schema validation, so the persisted
// value is `unknown` in practice — a hand-edited or corrupted settings.json can
// hand us anything. Normalize at the boundary so the decision function below can
// take a real enum instead of a bare string.
export function normalizeCloseBehavior(value: unknown): CloseBehavior {
	return closeBehaviorSchema.catch('ask').parse(value)
}

export function decideCloseAction({platform, hasTray, closeBehavior, runningCount}: DecideCloseOpts): CloseAction {
	// Linux without a tray service: honor "keep running in the tray" by
	// minimizing to the taskbar instead of hiding where nothing brings it back.
	if (platform === 'linux' && !hasTray && closeBehavior === 'tray') {
		return 'minimize'
	}

	// No tray (darwin, or tray init failed) — close means quit.
	if (platform === 'darwin' || !hasTray) {
		return runningCount === 0 ? 'allow' : 'warn-and-quit'
	}

	// Tray mode: intercept every close and route by persisted preference.
	if (closeBehavior === 'tray') return 'hide'

	if (closeBehavior === 'quit') {
		return runningCount === 0 ? 'quit-direct' : 'warn-and-quit'
	}

	// 'ask' (default): no active downloads → just quit, else offer the tray dialog.
	return runningCount === 0 ? 'quit-direct' : 'ask-tray'
}

export interface RevealableWindow {
	isMinimized(): boolean
	restore(): void
	show(): void
	focus(): void
}

// Brings the window forward from the tray, the taskbar or behind other windows.
// show() runs every time: focus() alone leaves a hidden window hidden, and
// Wayland never reports a window as minimized. A headless E2E window stays hidden.
export function revealMainWindow(window: RevealableWindow, {headless}: {headless: boolean}): void {
	if (headless) return
	if (window.isMinimized()) window.restore()
	window.show()
	window.focus()
}

export type RendererCrashAction = 'reload' | 'quit' | 'ignore'

export interface DecideRendererCrashOpts {
	reason: string
	isMainWindow: boolean
	dialogResponse: number
}

export function decideRendererCrashAction({reason, isMainWindow, dialogResponse}: DecideRendererCrashOpts): RendererCrashAction {
	if (reason === 'clean-exit') return 'ignore'
	if (!isMainWindow) return 'ignore'
	return dialogResponse === 0 ? 'reload' : 'quit'
}
