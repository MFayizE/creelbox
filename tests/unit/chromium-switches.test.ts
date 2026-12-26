import {readFileSync} from 'node:fs'
import {describe, expect, it, vi} from 'vite-plus/test'

import {applyChromiumSwitches, applyChromiumSwitchesFromEnv, chromiumSwitchLogSummary, chromiumSwitchesForRuntime} from '@main/chromiumSwitches.js'

describe('applyChromiumSwitchesFromEnv', () => {
	it('applies whitespace-separated Chromium switches from the dev escape hatch', () => {
		const appendSwitch = vi.fn()

		applyChromiumSwitchesFromEnv({CREELBOX_CHROMIUM_SWITCHES: 'disable-features=AudioServiceOutOfProcess,AutoplayIgnoreWebAudio no-pings'}, {appendSwitch})

		expect(appendSwitch).toHaveBeenNthCalledWith(1, 'disable-features', 'AudioServiceOutOfProcess,AutoplayIgnoreWebAudio')
		expect(appendSwitch).toHaveBeenNthCalledWith(2, 'no-pings', undefined)
		expect(appendSwitch).toHaveBeenCalledTimes(2)
	})

	it('ignores blank Chromium switch input', () => {
		const appendSwitch = vi.fn()

		applyChromiumSwitchesFromEnv({CREELBOX_CHROMIUM_SWITCHES: '  '}, {appendSwitch})

		expect(appendSwitch).not.toHaveBeenCalled()
	})

	it('disables out-of-process Chromium audio service on macOS 26 and newer', () => {
		expect(chromiumSwitchesForRuntime({platform: 'darwin', release: '25.5.0'})).toEqual(['force-ui-direction=ltr', 'disable-features=AudioServiceOutOfProcess'])
		expect(chromiumSwitchesForRuntime({platform: 'darwin', release: '24.6.0'})).toEqual(['force-ui-direction=ltr'])
		expect(chromiumSwitchesForRuntime({platform: 'linux', release: '6.8.0'})).toEqual(['force-ui-direction=ltr'])
	})

	it.each(['win32', 'darwin', 'linux'] as const)('keeps native views unmirrored on right-to-left systems: %s', platform => {
		const appendSwitch = vi.fn()
		applyChromiumSwitches(chromiumSwitchesForRuntime({platform, release: '25.5.0'}), {appendSwitch})
		expect(appendSwitch).toHaveBeenCalledWith('force-ui-direction', 'ltr')
	})

	it('applies the runtime switches before the app is ready, where Chromium still reads them', () => {
		const mainSource = readFileSync('src/main/index.ts', 'utf8')
		const applied = mainSource.indexOf('applyChromiumSwitches(chromiumSwitchesForRuntime(')
		const whenReady = mainSource.search(/app\s*\.whenReady\(\)/)
		expect(applied).toBeGreaterThan(-1)
		expect(whenReady).toBeGreaterThan(-1)
		expect(applied).toBeLessThan(whenReady)
	})

	it('summarizes Chromium switches without leaking switch values', () => {
		expect(chromiumSwitchLogSummary(['proxy-server=https://token@internal.example', 'disable-features=AudioServiceOutOfProcess', 'no-pings'])).toEqual({switchNames: ['proxy-server', 'disable-features', 'no-pings'], count: 3})
	})
})
