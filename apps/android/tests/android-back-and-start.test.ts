import {describe, expect, it, vi} from 'vite-plus/test'
import {runBackChain} from '../src/bridge/androidBackButton.js'
import {buildQueueItemForUrl, createUuid} from '../src/ui/androidQueueBuilders.js'

describe('IMP-041 Android Back order & extracted builders', () => {
	it('runs Back steps in strict order: dialog -> settings -> explore -> tab -> minimize (M-118, M-135)', () => {
		const calls: string[] = []
		const handled = runBackChain([
			() => {
				calls.push('dialog')
				return false
			},
			() => {
				calls.push('settings')
				return false
			},
			() => {
				calls.push('explore')
				return true
			},
			() => {
				calls.push('tab')
				return true
			}
		])

		expect(handled).toBe(true)
		expect(calls).toEqual(['dialog', 'settings', 'explore'])
	})

	it('returns false when every Back step declines so the app can minimize (M-118)', () => {
		const calls: string[] = []
		const handled = runBackChain([
			() => {
				calls.push('dialog')
				return false
			},
			() => {
				calls.push('settings')
				return false
			},
			() => {
				calls.push('explore')
				return false
			},
			() => {
				calls.push('tab')
				return false
			}
		])

		expect(handled).toBe(false)
		expect(calls).toEqual(['dialog', 'settings', 'explore', 'tab'])
	})

	it('short-circuits on the first step that handles Back (M-118)', () => {
		const second = vi.fn(() => true)
		expect(runBackChain([() => true, second])).toBe(true)
		expect(second).not.toHaveBeenCalled()
	})

	it('builds a valid pending queue item with a generated uuid (M-084)', () => {
		const id = createUuid()
		expect(id.length).toBeGreaterThan(8)
		const item = buildQueueItemForUrl('https://www.youtube.com/watch?v=abc12345678', {id: '1080p', name: 'Full HD 1080p', codec: 'MP4 · H.264', tier: '1080', res: 'Up to 1080p', opt: 'tv', subfolder: 'Full HD 1080p', icon: 'film'}, 'Downloads/Creelbox', {title: 'Test Video'})
		expect(item.url).toBe('https://www.youtube.com/watch?v=abc12345678')
		expect(item.title).toBe('Test Video')
		expect(item.status).toBe('pending')
		expect(item.id.length).toBeGreaterThan(8)
	})
})
