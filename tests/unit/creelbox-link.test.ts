import {describe, expect, it} from 'vite-plus/test'
import {creelboxLinkArgs, buildCreelboxLink, parseCreelboxLink} from '@shared/creelboxLink.js'

const VIDEO = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'

function link(query: string, head = 'creelbox://open'): string {
	return `${head}${query}`
}

describe('parseCreelboxLink', () => {
	it('takes the one web link an open link carries', () => {
		expect(parseCreelboxLink(link(`?url=${encodeURIComponent(VIDEO)}`))).toEqual({ok: true, url: VIDEO})
		expect(parseCreelboxLink(link('?url=http%3A%2F%2Fexample.com%2Fclip'))).toEqual({ok: true, url: 'http://example.com/clip'})
	})

	it('accepts the trailing slash and letter case browsers and shells add', () => {
		expect(parseCreelboxLink(link(`?url=${encodeURIComponent(VIDEO)}`, 'creelbox://open/'))).toEqual({ok: true, url: VIDEO})
		expect(parseCreelboxLink(link(`?url=${encodeURIComponent(VIDEO)}`, 'CREELBOX://Open'))).toEqual({ok: true, url: VIDEO})
	})

	it('keeps the whole link, punctuation included', () => {
		for (const url of ['https://example.com/video,part2.mp4', 'https://example.com/watch?token=abc;def', "https://example.com/a'b|c"]) {
			expect(parseCreelboxLink(buildCreelboxLink(url))).toEqual({ok: true, url})
		}
	})

	it('round-trips the links it builds', () => {
		const tricky = 'https://example.com/watch?v=1&list=PL2#t=30'
		expect(parseCreelboxLink(buildCreelboxLink(tricky))).toEqual({ok: true, url: tricky})
	})

	it.each([
		['another scheme', `https://open?url=${encodeURIComponent(VIDEO)}`, 'wrongScheme'],
		['no url at all', 'creelbox://open', 'wrongParams'],
		['an empty url', 'creelbox://open?url=', 'notAWebLink'],
		['another action', `creelbox://download?url=${encodeURIComponent(VIDEO)}`, 'wrongAction'],
		['a path after the action', `creelbox://open/now?url=${encodeURIComponent(VIDEO)}`, 'wrongAction'],
		['two urls', `creelbox://open?url=${encodeURIComponent(VIDEO)}&url=${encodeURIComponent(VIDEO)}`, 'wrongParams'],
		['an extra parameter', `creelbox://open?url=${encodeURIComponent(VIDEO)}&folder=%2Ftmp`, 'wrongParams'],
		['credentials', `creelbox://me:secret@open?url=${encodeURIComponent(VIDEO)}`, 'extraParts'],
		['a port', `creelbox://open:80?url=${encodeURIComponent(VIDEO)}`, 'extraParts'],
		['a fragment', `creelbox://open?url=${encodeURIComponent(VIDEO)}#x`, 'extraParts'],
		['a file url', `creelbox://open?url=${encodeURIComponent('file:///etc/passwd')}`, 'notAWebLink'],
		['a javascript url', `creelbox://open?url=${encodeURIComponent('javascript:alert(1)')}`, 'notAWebLink'],
		['a content url', `creelbox://open?url=${encodeURIComponent('content://media/1')}`, 'notAWebLink'],
		['a login inside the link', `creelbox://open?url=${encodeURIComponent('https://me:secret@example.com/v')}`, 'notAWebLink'],
		['a user name inside the link', `creelbox://open?url=${encodeURIComponent('https://example.com@evil.com/')}`, 'notAWebLink'],
		['a line break inside the link', `creelbox://open?url=${encodeURIComponent(`${VIDEO}\r\nX: y`)}`, 'notAWebLink'],
		['a hidden character inside the link', `creelbox://open?url=${encodeURIComponent(`${VIDEO}\u0000`)}`, 'notAWebLink'],
		['broken percent encoding', 'creelbox://open?url=%E0%A4%A', 'notAWebLink'],
		['a nested creelbox link', `creelbox://open?url=${encodeURIComponent(buildCreelboxLink(VIDEO))}`, 'notAWebLink'],
		['text around the link', `creelbox://open?url=${encodeURIComponent(`watch ${VIDEO}`)}`, 'notAWebLink'],
		['two links in one value', `creelbox://open?url=${encodeURIComponent(`${VIDEO} ${VIDEO}`)}`, 'notAWebLink'],
		['no url syntax at all', 'creelbox:open', 'wrongAction'],
		['garbage', 'not a link', 'notAUrl']
	])('rejects %s', (_name, raw, reason) => {
		expect(parseCreelboxLink(raw)).toEqual({ok: false, reason})
	})

	it('rejects a link too long to be one a person clicked', () => {
		const longVideo = `https://example.com/${'a'.repeat(9000)}`
		expect(parseCreelboxLink(buildCreelboxLink(longVideo))).toEqual({ok: false, reason: 'tooLong'})
	})
})

describe('creelboxLinkArgs', () => {
	it('finds the link among the arguments the OS passed, wherever Chromium put it', () => {
		const opened = buildCreelboxLink(VIDEO)
		expect(creelboxLinkArgs(['C:\\Creelbox\\Creelbox.exe', '--', opened])).toEqual([opened])
		expect(creelboxLinkArgs(['/app/creelbox.bin', opened, '--no-sandbox'])).toEqual([opened])
		expect(creelboxLinkArgs(['/app/creelbox.bin', 'CREELBOX://open?url=x'])).toEqual(['CREELBOX://open?url=x'])
	})

	it('ignores every other argument', () => {
		expect(creelboxLinkArgs(['/Applications/Creelbox.app/Contents/MacOS/Creelbox', '--inspect=0', 'out/main/index.js', VIDEO, 'creelboxish'])).toEqual([])
	})
})
