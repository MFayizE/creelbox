// @vitest-environment node

import {describe, expect, it} from 'vite-plus/test'
import {decideCloseAction, decideRendererCrashAction, normalizeCloseBehavior, revealMainWindow} from '@main/windowLifecycle.js'

describe('decideCloseAction — no tray (darwin or tray init failed)', () => {
	it('darwin + no downloads → allow', () => {
		expect(decideCloseAction({platform: 'darwin', hasTray: false, closeBehavior: 'ask', runningCount: 0})).toBe('allow')
	})

	it('darwin + running downloads → warn-and-quit', () => {
		expect(decideCloseAction({platform: 'darwin', hasTray: false, closeBehavior: 'ask', runningCount: 1})).toBe('warn-and-quit')
	})

	it('darwin ignores hasTray — tray is never created on darwin', () => {
		expect(decideCloseAction({platform: 'darwin', hasTray: true, closeBehavior: 'tray', runningCount: 5})).toBe('warn-and-quit')
	})

	it('linux without tray + no downloads → allow', () => {
		expect(decideCloseAction({platform: 'linux', hasTray: false, closeBehavior: 'ask', runningCount: 0})).toBe('allow')
	})

	it('linux without tray + running → warn-and-quit', () => {
		expect(decideCloseAction({platform: 'linux', hasTray: false, closeBehavior: 'ask', runningCount: 3})).toBe('warn-and-quit')
	})

	it('linux without tray + closeBehavior=tray → minimize instead of hiding invisibly (M-071)', () => {
		expect(decideCloseAction({platform: 'linux', hasTray: false, closeBehavior: 'tray', runningCount: 0})).toBe('minimize')
		expect(decideCloseAction({platform: 'linux', hasTray: false, closeBehavior: 'tray', runningCount: 2})).toBe('minimize')
	})
})

describe('decideCloseAction — tray present', () => {
	it('closeBehavior=tray → hide (regardless of download count)', () => {
		expect(decideCloseAction({platform: 'linux', hasTray: true, closeBehavior: 'tray', runningCount: 0})).toBe('hide')
		expect(decideCloseAction({platform: 'linux', hasTray: true, closeBehavior: 'tray', runningCount: 5})).toBe('hide')
	})

	it('closeBehavior=quit + no downloads → quit-direct', () => {
		expect(decideCloseAction({platform: 'win32', hasTray: true, closeBehavior: 'quit', runningCount: 0})).toBe('quit-direct')
	})

	it('closeBehavior=quit + running → warn-and-quit', () => {
		expect(decideCloseAction({platform: 'win32', hasTray: true, closeBehavior: 'quit', runningCount: 2})).toBe('warn-and-quit')
	})

	it('closeBehavior=ask + no downloads → quit-direct', () => {
		expect(decideCloseAction({platform: 'linux', hasTray: true, closeBehavior: 'ask', runningCount: 0})).toBe('quit-direct')
	})

	it('closeBehavior=ask + running → ask-tray (first-time tray dialog)', () => {
		expect(decideCloseAction({platform: 'linux', hasTray: true, closeBehavior: 'ask', runningCount: 1})).toBe('ask-tray')
	})

	it('normalizes an out-of-enum persisted value to ask', () => {
		// SettingsStore reads electron-store without schema validation, so a
		// hand-edited settings.json can still hand us anything at all.
		expect(normalizeCloseBehavior('unknown')).toBe('ask')
		expect(normalizeCloseBehavior(undefined)).toBe('ask')
		expect(normalizeCloseBehavior(null)).toBe('ask')
		expect(normalizeCloseBehavior(7)).toBe('ask')
		expect(decideCloseAction({platform: 'linux', hasTray: true, closeBehavior: normalizeCloseBehavior('unknown'), runningCount: 0})).toBe('quit-direct')
		expect(decideCloseAction({platform: 'linux', hasTray: true, closeBehavior: normalizeCloseBehavior('unknown'), runningCount: 2})).toBe('ask-tray')
	})

	it('passes through every value the schema allows', () => {
		expect(normalizeCloseBehavior('tray')).toBe('tray')
		expect(normalizeCloseBehavior('quit')).toBe('quit')
		expect(normalizeCloseBehavior('ask')).toBe('ask')
	})
})

describe('revealMainWindow', () => {
	function reveal(minimized: boolean, headless: boolean): string[] {
		const calls: string[] = []
		revealMainWindow({isMinimized: () => minimized, restore: () => calls.push('restore'), show: () => calls.push('show'), focus: () => calls.push('focus')}, {headless})
		return calls
	}

	it('shows and focuses a window hidden in the tray', () => {
		// Also a minimized one on Wayland, which reports isMinimized() as false.
		expect(reveal(false, false)).toEqual(['show', 'focus'])
	})

	it('restores, shows and focuses a minimized window', () => {
		expect(reveal(true, false)).toEqual(['restore', 'show', 'focus'])
	})

	it('leaves a headless window hidden and without focus', () => {
		expect(reveal(false, true)).toEqual([])
		expect(reveal(true, true)).toEqual([])
	})
})

describe('decideRendererCrashAction', () => {
	it('clean-exit → ignore regardless of window', () => {
		expect(decideRendererCrashAction({reason: 'clean-exit', isMainWindow: true, dialogResponse: 0})).toBe('ignore')
		expect(decideRendererCrashAction({reason: 'clean-exit', isMainWindow: false, dialogResponse: 0})).toBe('ignore')
	})

	it('non-main window crash → ignore', () => {
		expect(decideRendererCrashAction({reason: 'crashed', isMainWindow: false, dialogResponse: 0})).toBe('ignore')
	})

	it('main window crash + user picks reload (0) → reload', () => {
		expect(decideRendererCrashAction({reason: 'crashed', isMainWindow: true, dialogResponse: 0})).toBe('reload')
	})

	it('main window crash + user picks quit (1) → quit', () => {
		expect(decideRendererCrashAction({reason: 'killed', isMainWindow: true, dialogResponse: 1})).toBe('quit')
	})

	it('oom crash + reload response → reload', () => {
		expect(decideRendererCrashAction({reason: 'oom', isMainWindow: true, dialogResponse: 0})).toBe('reload')
	})
})
