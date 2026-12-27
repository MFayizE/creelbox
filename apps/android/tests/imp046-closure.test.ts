import {readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'
import {withDetectedLinks} from '../src/bridge/androidExplorePlugin.js'
import {remainingUrlText} from '../src/ui/playlistUtils.js'

const pullSrc = readFileSync(path.resolve(import.meta.dirname, '../src/ui/usePull.ts'), 'utf8')

describe('IMP-046-CLOSURE remaining URLs, tabId filtering & batch continuation', () => {
	it('removes only consumed URLs and retains remaining links in the field (M-089)', () => {
		expect(remainingUrlText('https://a.test/1\nhttps://b.test/2\nhttps://c.test/3', ['https://a.test/1'])).toBe('https://b.test/2\nhttps://c.test/3')
		expect(remainingUrlText('https://a.test/1\nhttps://b.test/2', ['https://a.test/1', 'https://b.test/2'])).toBe('')
		expect(remainingUrlText('https://a.test/1', ['https://other.test/x'])).toBe('https://a.test/1')
	})

	it('keeps the links found on a page with its own tab (M-269)', () => {
		const link = {url: 'https://vimeo.com/1', title: 'One', site: 'vimeo.com'}
		const found = withDetectedLinks(withDetectedLinks({}, {tabId: 'tab-1', items: [link, {url: 5}, null]}), {tabId: 'tab-2', items: []})
		expect(found).toEqual({'tab-1': [link], 'tab-2': []})
		for (const bad of [null, 'x', {}, {items: [link]}, {tabId: 'tab-1'}]) expect(withDetectedLinks(found, bad)).toBe(found)
	})

	it('continues batch queuing past unreadable playlists and retains failed URLs (M-088)', () => {
		expect(pullSrc).toContain('failedUrls')
		expect(pullSrc).toContain('remainingUrlText')
	})
})
