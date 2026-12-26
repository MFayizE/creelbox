import {describe, expect, it, vi} from 'vite-plus/test'
import type {YtDlpFormat} from 'yt-dlp-bridge/info'
import {createHeadLengthFetcher, fetchHeadLength, lookUpMissingSizes, needsSizeLookup, SIZE_LOOKUP_MAX, type HeadLength, type HeadResponse} from '@main/services/formatSizeLookup.js'

function plain(id: string, extra: Partial<YtDlpFormat> = {}): YtDlpFormat {
	return {format_id: id, url: `https://cdn.example/${id}.mp4`, protocol: 'https', ext: 'mp4', ...extra}
}

const NEVER: AbortSignal = new AbortController().signal

describe('needsSizeLookup', () => {
	it('asks only for a plain web file with no size of any kind', () => {
		expect(needsSizeLookup(plain('sd'))).toBe(true)
		expect(needsSizeLookup(plain('sd', {protocol: 'http'}))).toBe(true)
		expect(needsSizeLookup(plain('sd', {filesize: 10}))).toBe(false)
		expect(needsSizeLookup(plain('sd', {filesize_approx: 10}))).toBe(false)
		// A manifest's own length says nothing about the media.
		expect(needsSizeLookup(plain('hls', {protocol: 'm3u8_native'}))).toBe(false)
		expect(needsSizeLookup(plain('dash', {protocol: 'http_dash_segments'}))).toBe(false)
		expect(needsSizeLookup(plain('x', {url: undefined}))).toBe(false)
	})
})

describe('lookUpMissingSizes', () => {
	it('fills each missing size from its server, with the format’s own headers', async () => {
		const headLength = vi.fn<HeadLength>(async url => (url.endsWith('/hd.mp4') ? 16_344_300 : 3_576_134))
		const formats = [plain('sd', {http_headers: {Referer: 'https://www.facebook.com/'}}), plain('hd'), plain('dash-v', {filesize: 9})]
		const sized = await lookUpMissingSizes(formats, headLength, NEVER)
		expect(Object.fromEntries(sized)).toEqual({sd: 3_576_134, hd: 16_344_300})
		expect(headLength).toHaveBeenCalledTimes(2)
		expect(headLength).toHaveBeenCalledWith('https://cdn.example/sd.mp4', {Referer: 'https://www.facebook.com/'}, expect.any(AbortSignal))
	})

	it('leaves a format without a size when its server does not say or fails', async () => {
		const headLength = vi.fn<HeadLength>(async url => {
			if (url.endsWith('/a.mp4')) return null
			throw new Error('ECONNRESET')
		})
		const sized = await lookUpMissingSizes([plain('a'), plain('b')], headLength, NEVER)
		expect(sized.size).toBe(0)
	})

	it(`asks about ${SIZE_LOOKUP_MAX} files at most`, async () => {
		const headLength = vi.fn<HeadLength>(async () => 1)
		await lookUpMissingSizes(
			Array.from({length: SIZE_LOOKUP_MAX + 3}, (_, i) => plain(`f${i}`)),
			headLength,
			NEVER
		)
		expect(headLength).toHaveBeenCalledTimes(SIZE_LOOKUP_MAX)
	})

	it('gives up on a slow server within the budget, keeping what arrived', async () => {
		const headLength = vi.fn<HeadLength>((url, _headers, signal) =>
			url.endsWith('/fast.mp4')
				? Promise.resolve(5)
				: new Promise((_resolve, reject) => {
						signal.addEventListener('abort', () => reject(signal.reason), {once: true})
					})
		)
		const started = Date.now()
		const sized = await lookUpMissingSizes([plain('fast'), plain('slow')], headLength, NEVER, 50)
		expect(Date.now() - started).toBeLessThan(2_000)
		expect(Object.fromEntries(sized)).toEqual({fast: 5})
	})

	it('asks nothing once the probe is cancelled', async () => {
		const headLength = vi.fn<HeadLength>(async () => 1)
		const cancelled = new AbortController()
		cancelled.abort()
		const sized = await lookUpMissingSizes([plain('a')], headLength, cancelled.signal)
		expect(headLength).not.toHaveBeenCalled()
		expect(sized.size).toBe(0)
	})
})

describe('fetchHeadLength', () => {
	function stubHead(answers: Record<string, HeadResponse>) {
		const send = vi.fn(async (url: URL, _headers: Readonly<Record<string, string>>, _signal: AbortSignal) => answers[url.toString()] ?? {statusCode: 404, location: undefined, contentLength: undefined})
		return {send, head: createHeadLengthFetcher(undefined, send)}
	}
	const sized = (length: number): HeadResponse => ({statusCode: 200, location: undefined, contentLength: String(length)})
	const redirect = (location: string): HeadResponse => ({statusCode: 302, location, contentLength: undefined})

	it('reads the length of a public file, following its redirects', async () => {
		const {send, head} = stubHead({'https://cdn.example/a.mp4': redirect('/b.mp4'), 'https://cdn.example/b.mp4': sized(1234)})
		expect(await head('https://cdn.example/a.mp4', {Referer: 'https://site.example/'}, NEVER)).toBe(1234)
		expect(send).toHaveBeenCalledTimes(2)
		expect(send.mock.calls[1]?.[0].toString()).toBe('https://cdn.example/b.mp4')
		expect(send.mock.calls[1]?.[1]).toEqual({Referer: 'https://site.example/'})
	})

	// A site's format list must not make Creelbox ask the user's own network.
	it.each(['http://localhost/a.mp4', 'http://192.168.1.1/a.mp4', 'http://[::1]/a.mp4', 'file:///etc/passwd'])('asks nothing of %s', async url => {
		const {send, head} = stubHead({[url]: sized(1)})
		expect(await head(url, {}, NEVER)).toBeNull()
		expect(send).not.toHaveBeenCalled()
		expect(await fetchHeadLength(url, {}, NEVER)).toBeNull()
	})

	it('stops at a redirect into a private address', async () => {
		const {send, head} = stubHead({'https://cdn.example/a.mp4': redirect('http://10.0.0.1/a.mp4'), 'http://10.0.0.1/a.mp4': sized(1)})
		expect(await head('https://cdn.example/a.mp4', {}, NEVER)).toBeNull()
		expect(send).toHaveBeenCalledTimes(1)
	})

	it('gives up on a redirect loop', async () => {
		const {send, head} = stubHead({'https://cdn.example/a.mp4': redirect('https://cdn.example/a.mp4')})
		expect(await head('https://cdn.example/a.mp4', {}, NEVER)).toBeNull()
		expect(send.mock.calls.length).toBeLessThanOrEqual(6)
	})
})
