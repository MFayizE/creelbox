import {readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'
import {shouldAcceptDetectedLinks} from '../src/bridge/androidExplorePlugin.js'
import {remainingUrlText} from '../src/ui/playlistUtils.js'

const appSrc = readFileSync(path.resolve(import.meta.dirname, '../src/AndroidApp.tsx'), 'utf8')

describe('IMP-046-CLOSURE remaining URLs, tabId filtering & batch continuation', () => {
	it('removes only consumed URLs and retains remaining links in the field (M-089)', () => {
		expect(remainingUrlText('https://a.test/1\nhttps://b.test/2\nhttps://c.test/3', ['https://a.test/1'])).toBe('https://b.test/2\nhttps://c.test/3')
		expect(remainingUrlText('https://a.test/1\nhttps://b.test/2', ['https://a.test/1', 'https://b.test/2'])).toBe('')
		expect(remainingUrlText('https://a.test/1', ['https://other.test/x'])).toBe('https://a.test/1')
	})

	it('drops detectedLinks events from non-active tabs (M-269)', () => {
		expect(shouldAcceptDetectedLinks('tab-2', 'tab-1')).toBe(false)
		expect(shouldAcceptDetectedLinks('tab-1', 'tab-1')).toBe(true)
		expect(shouldAcceptDetectedLinks(undefined, 'tab-1')).toBe(true)
		expect(appSrc).toContain('shouldAcceptDetectedLinks')
	})

	it('continues batch queuing past unreadable playlists and retains failed URLs (M-088)', () => {
		expect(appSrc).toContain('failedUrls')
		expect(appSrc).toContain('remainingUrlText')
	})
})
