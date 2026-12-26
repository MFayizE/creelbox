// @vitest-environment node
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {afterEach, describe, expect, it, vi} from 'vite-plus/test'

interface MockNotificationInstance {
	show: ReturnType<typeof vi.fn>
	emit(event: string, ...args: unknown[]): void
}

const {notificationInstances, isSupportedMock} = vi.hoisted(() => ({notificationInstances: [] as MockNotificationInstance[], isSupportedMock: vi.fn(() => true)}))

vi.mock('electron', () => {
	class MockNotification {
		static isSupported = isSupportedMock
		private readonly listeners = new Map<string, Array<(...args: unknown[]) => void>>()
		show = vi.fn()
		constructor() {
			notificationInstances.push(this)
		}
		on(event: string, fn: (...args: unknown[]) => void): this {
			const list = this.listeners.get(event) ?? []
			list.push(fn)
			this.listeners.set(event, list)
			return this
		}
		emit(event: string, ...args: unknown[]): void {
			for (const fn of this.listeners.get(event) ?? []) fn(...args)
		}
	}
	return {app: {isPackaged: true}, Notification: MockNotification}
})

import log from 'electron-log/main.js'
import {balloonNotifier, createHotkeyOsNotifier, createSinkNotifier} from '@main/services/hotkeyOsNotifier.js'

// The sink notifier is the E2E assertion point for hotkey OS notifications:
// instead of posting to the OS (undetectable in tests), every notification
// body is appended as one line to a file the spec reads.
describe('createSinkNotifier', () => {
	let dir: string | null = null

	afterEach(() => {
		if (dir) fs.rmSync(dir, {recursive: true, force: true})
		dir = null
	})

	it('appends each notification body as a line, creating parent dirs', () => {
		dir = fs.mkdtempSync(path.join(os.tmpdir(), 'creelbox-sink-notifier-'))
		const sinkPath = path.join(dir, 'nested', 'notifications.log')
		const notifier = createSinkNotifier(sinkPath)

		notifier.show('first body')
		notifier.show('second body')

		expect(fs.readFileSync(sinkPath, 'utf8')).toBe('first body\nsecond body\n')
	})

	it('keeps multi-line bodies on one line so the spec can assert per-line', () => {
		dir = fs.mkdtempSync(path.join(os.tmpdir(), 'creelbox-sink-notifier-'))
		const sinkPath = path.join(dir, 'notifications.log')
		const notifier = createSinkNotifier(sinkPath)

		notifier.show('line one\nline two')

		expect(fs.readFileSync(sinkPath, 'utf8').split('\n')).toEqual(['line one line two', ''])
	})
})

// Windows portable builds ship without a Start Menu shortcut, so Windows has no
// registered AppUserModelID to match a toast against and drops every one of
// them. A tray balloon hangs off the tray icon instead, which needs no AUMID.
describe('balloonNotifier', () => {
	it('routes the body to the tray and leaves the fallback untouched', () => {
		const balloons: string[] = []
		const fallbacks: string[] = []
		const notifier = balloonNotifier({displayBalloon: body => (balloons.push(body), true)}, {show: body => void fallbacks.push(body)})

		notifier.show('queued')

		expect(balloons).toEqual(['queued'])
		expect(fallbacks).toEqual([])
	})

	it('falls back when there is no tray to hang the balloon off', () => {
		const fallbacks: string[] = []
		const notifier = balloonNotifier({displayBalloon: () => false}, {show: body => void fallbacks.push(body)})

		notifier.show('queued')

		expect(fallbacks).toEqual(['queued'])
	})

	it('routes both portable and scoop Windows installs through the tray balloon (M-047)', () => {
		const origPlatform = Object.getOwnPropertyDescriptor(process, 'platform')!
		Object.defineProperty(process, 'platform', {value: 'win32', configurable: true})
		try {
			for (const installChannel of ['portable', 'scoop'] as const) {
				const balloons: string[] = []
				const notifier = createHotkeyOsNotifier({} as never, {balloonHost: {displayBalloon: body => (balloons.push(body), true)}, installChannel})
				notifier.show(`queued-${installChannel}`)
				expect(balloons).toEqual([`queued-${installChannel}`])
			}
		} finally {
			Object.defineProperty(process, 'platform', origPlatform)
		}
	})

	it('logs when OS notifications are unsupported or emit failed (M-242)', () => {
		const warn = vi.spyOn(log, 'warn').mockImplementation(() => undefined)
		notificationInstances.length = 0
		isSupportedMock.mockReturnValueOnce(false)
		try {
			const notifier = createHotkeyOsNotifier({isDestroyed: () => false, show: vi.fn(), focus: vi.fn()} as never, {balloonHost: {displayBalloon: () => false}, installChannel: 'direct'})
			notifier.show('unsupported')
			expect(warn).toHaveBeenCalledWith(expect.stringContaining('not supported'))

			isSupportedMock.mockReturnValueOnce(true)
			notifier.show('will-fail')
			expect(notificationInstances).toHaveLength(1)
			notificationInstances[0].emit('failed', {}, 'permission denied')
			expect(warn).toHaveBeenCalledWith('[hotkey] OS notification failed', {error: 'permission denied'})
		} finally {
			warn.mockRestore()
		}
	})
})
