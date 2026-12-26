// @vitest-environment node
import {describe, expect, it} from 'vite-plus/test'
import {hasLinuxStatusNotifierWatcher} from '@main/services/linuxTraySupport.js'

describe('hasLinuxStatusNotifierWatcher (M-071)', () => {
	it('returns true off linux without invoking dbus-send', async () => {
		let called = false
		const result = await hasLinuxStatusNotifierWatcher({
			platform: 'win32',
			exec: async () => {
				called = true
				return {stdout: 'boolean false'}
			}
		})
		expect(result).toBe(true)
		expect(called).toBe(false)
	})

	it('returns true on linux when StatusNotifierWatcher has a bus owner', async () => {
		const result = await hasLinuxStatusNotifierWatcher({platform: 'linux', exec: async () => ({stdout: 'method return time=1\n   boolean true\n'})})
		expect(result).toBe(true)
	})

	it('returns false on linux when StatusNotifierWatcher has no owner or dbus-send fails', async () => {
		expect(await hasLinuxStatusNotifierWatcher({platform: 'linux', exec: async () => ({stdout: '   boolean false\n'})})).toBe(false)
		expect(
			await hasLinuxStatusNotifierWatcher({
				platform: 'linux',
				exec: async () => {
					throw new Error('ENOENT')
				}
			})
		).toBe(false)
	})
})
