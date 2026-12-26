import {describe, expect, it} from 'vite-plus/test'
import {WINDOW_MIN_HEIGHT} from '@shared/constants.js'
import {resolveWindowMinHeight} from '@main/windowBounds.js'

describe('window sizing constants', () => {
	it('keeps the baseline minimum height at or below 760px', () => {
		expect(WINDOW_MIN_HEIGHT).toBeLessThanOrEqual(760)
	})

	it('caps minimum height to the display work area height on small laptops (M-070)', () => {
		// 1920x1080 at 150% scaling -> 672px free height above taskbar
		expect(resolveWindowMinHeight(672)).toBe(672)
		// 1366x768 -> 720px free height above 48px taskbar
		expect(resolveWindowMinHeight(720)).toBe(720)
		// 1920x1080 at 100% -> 1032px free height
		expect(resolveWindowMinHeight(1032)).toBe(WINDOW_MIN_HEIGHT)
		// Very small work area respects floor; missing falls back to WINDOW_MIN_HEIGHT
		expect(resolveWindowMinHeight(300)).toBe(480)
		expect(resolveWindowMinHeight(undefined)).toBe(WINDOW_MIN_HEIGHT)
	})
})
