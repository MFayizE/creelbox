import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {buildCreelboxLink} from '@shared/creelboxLink.js'
import {IncomingLinks, linkFrom, MAX_WAITING_LINKS} from '../src/bridge/incomingLinks.js'

const VIDEO = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
const shared = (url: string): string | null => linkFrom({url, source: 'share'})
const opened = (url: string): string | null => linkFrom({url, source: 'deeplink'})

describe('linkFrom', () => {
	it('takes the web link out of a creelbox link', () => {
		expect(opened(buildCreelboxLink(VIDEO))).toBe(VIDEO)
		expect(opened(`CREELBOX://Open/?url=${encodeURIComponent(VIDEO)}`)).toBe(VIDEO)
		expect(shared(VIDEO)).toBe(VIDEO)
	})

	it.each([
		['a broken percent sign', 'creelbox://open?url=%E0%A4%A'],
		['another action', `creelbox://settings?url=${encodeURIComponent(VIDEO)}`],
		['no link', 'creelbox://open'],
		['a creelbox link inside', buildCreelboxLink(buildCreelboxLink(VIDEO))],
		['a file', buildCreelboxLink('file:///etc/passwd')],
		['a script', buildCreelboxLink('javascript:alert(1)')],
		['an app address', buildCreelboxLink('content://com.creelbox.app/x')],
		['an intent', buildCreelboxLink('intent://x#Intent;end')],
		['a login', buildCreelboxLink('https://me:secret@site.com/v')],
		['a new line', buildCreelboxLink(`${VIDEO}\r\nX: y`)],
		['a hidden sign', buildCreelboxLink(`${VIDEO}\u0000`)],
		['a huge link', buildCreelboxLink(`${VIDEO}${'a'.repeat(9000)}`)],
		['a plain web link', VIDEO],
		['nothing', '']
	])('ignores %s', (_name, url) => {
		expect(opened(url)).toBeNull()
	})

	it.each(['cookieFile', 'outputDir', 'treeUri', 'formatSelector', 'settings', 'updateUrl'])('a link that also sets %s is ignored as a whole', name => {
		expect(opened(`${buildCreelboxLink(VIDEO)}&${name}=x`)).toBeNull()
	})

	it.each(['just words', 'file:///etc/passwd', 'https://me:secret@site.com/v', `https://site.com/${'a'.repeat(9000)}`, buildCreelboxLink('file:///etc/passwd')])('ignores a shared %s', url => {
		expect(shared(url)).toBeNull()
	})
})

describe('IncomingLinks', () => {
	let links: IncomingLinks
	beforeEach(() => {
		links = new IncomingLinks()
	})
	const receive = (...urls: string[]): void => urls.forEach(url => links.receive({url, source: 'share'}))

	it('keeps links until the page listens, each once, in order', () => {
		receive('https://a.com/', 'https://b.com/', 'https://a.com/')
		const listener = vi.fn()
		links.listen(listener)
		links.flush()
		expect(listener.mock.calls).toEqual([['https://b.com/'], ['https://a.com/']])
		links.flush()
		expect(listener).toHaveBeenCalledTimes(2)
	})

	it('keeps only the newest of a flood', () => {
		receive(...Array.from({length: 5000}, (_, n) => `https://a.com/${n}`))
		const listener = vi.fn()
		links.listen(listener)
		links.flush()
		expect(listener).toHaveBeenCalledTimes(MAX_WAITING_LINKS)
		expect(listener).toHaveBeenLastCalledWith('https://a.com/4999')
	})

	it('hands on at once to a page that listens, and to none that left', () => {
		const listener = vi.fn()
		const stop = links.listen(listener)
		receive('https://a.com/', 'javascript:alert(1)')
		expect(listener.mock.calls).toEqual([['https://a.com/']])
		stop()
		receive('https://b.com/')
		expect(listener).toHaveBeenCalledTimes(1)
	})

	it('keeps links when flushed with nobody listening', () => {
		receive('https://a.com/')
		links.flush()
		const listener = vi.fn()
		links.listen(listener)
		links.flush()
		expect(listener).toHaveBeenCalledWith('https://a.com/')
	})
})
