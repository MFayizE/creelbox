import {describe, expect, it, vi} from 'vite-plus/test'
import {ProbeService, type ProbeServiceOptions} from '@main/services/ProbeService.js'
import type {YtDlpResult} from '@main/services/YtDlp.js'

const SHARE = 'https://short.test/abc'
const PAGE = 'https://video.test/watch/1'

const info = (url: string, more: Record<string, unknown> = {}): YtDlpResult => ({
	kind: 'success',
	stdout: JSON.stringify({_type: 'video', id: '1', title: 'Video', extractor: 'video', extractor_key: 'Video', webpage_url: url, formats: [{format_id: '18', ext: 'mp4', vcodec: 'avc1', acodec: 'mp4a.40.2'}], ...more}),
	stderr: '',
	usedExtractorFallback: false
})
const failure = (rawError: string): YtDlpResult => ({kind: 'exit-error', exitCode: 1, errorKind: 'unknown', rawError, stdout: '', stderr: rawError})
const UNSUPPORTED = failure(`ERROR: Unsupported URL: ${SHARE}`)

function setup(answers: Record<string, YtDlpResult>, resolveShareLink?: ProbeServiceOptions['resolveShareLink']) {
	const run = vi.fn(async (request: {url: string}) => answers[request.url] ?? failure(`ERROR: Unsupported URL: ${request.url}`))
	const service = new ProbeService({run} as never, false, undefined, resolveShareLink ? {resolveShareLink} : {})
	const probe = () => service.probe(SHARE, {kind: 'interactive', playlistMode: 'video'})
	return {service, probe, asked: () => run.mock.calls.map(([request]) => request.url)}
}

describe('ProbeService — share links', () => {
	it('reads the page behind a link yt-dlp does not support, and says which page it was', async () => {
		const {probe, asked} = setup({[SHARE]: UNSUPPORTED, [PAGE]: info(PAGE)}, async () => PAGE)
		const result = await probe()
		expect(result.ok ? result.data : result.error).toMatchObject({kind: 'video', webpageUrl: PAGE, resolvedLink: PAGE})
		expect(asked()).toEqual([SHARE, PAGE])
	})

	it('asks nobody about a link yt-dlp reads itself, or one that failed for another reason', async () => {
		const resolve = vi.fn(async () => PAGE)
		const good = await setup({[SHARE]: info(SHARE)}, resolve).probe()
		expect(good.ok && 'resolvedLink' in good.data).toBe(false)
		await setup({[SHARE]: failure('ERROR: [video] 1: Video unavailable')}, resolve).probe()
		expect(resolve).not.toHaveBeenCalled()
	})

	it('keeps the first error when the link leads nowhere, or to a page yt-dlp does not support either', async () => {
		for (const target of [null, SHARE, 'https://other.test/']) {
			const result = await setup({}, async () => target).probe()
			expect(result.ok ? null : result.error).toMatchObject({kind: 'ytdlp', error: {kind: 'unsupportedUrl', raw: `ERROR: Unsupported URL: ${SHARE}`}})
		}
	})

	it('says what is wrong with the page itself, and follows only once', async () => {
		const resolve = vi.fn(async (url: string) => (url === SHARE ? PAGE : SHARE))
		const result = await setup({[SHARE]: UNSUPPORTED, [PAGE]: failure('ERROR: [video] 1: Private video. Sign in if you have been granted access')}, resolve).probe()
		expect(result.ok ? null : result.error).toMatchObject({kind: 'ytdlp', error: {raw: expect.stringContaining('Private video')}})
		expect(resolve).toHaveBeenCalledTimes(1)
	})

	it('a cancelled probe asks for no page', async () => {
		const resolve = vi.fn(async () => {
			service.cancelInFlight()
			return PAGE
		})
		const {service, probe, asked} = setup({[PAGE]: info(PAGE)}, resolve)
		const result = await probe()
		expect(result.ok ? null : result.error).toMatchObject({code: 'cancelled'})
		expect(asked()).toEqual([SHARE])
	})
})

describe('ProbeService — a redirect that yt-dlp reports', () => {
	const redirect = (url: string): YtDlpResult => info(SHARE, {_type: 'url', url})

	it.each(['http://127.0.0.1:8080/', 'https://192.168.1.1/admin', 'http://[::ffff:169.254.169.254]/', 'file:///etc/passwd', 'https://me:secret@video.test/'])('never leads into the user’s own network or to a login (%s)', async target => {
		const {probe, asked} = setup({[SHARE]: redirect(target), [target]: info(target)})
		expect((await probe()).ok).toBe(false)
		expect(asked()).toEqual([SHARE])
	})

	it('leads to public pages as before', async () => {
		const {probe, asked} = setup({[SHARE]: redirect(PAGE), [PAGE]: info(PAGE)})
		expect((await probe()).ok).toBe(true)
		expect(asked()).toEqual([SHARE, PAGE])
	})

	it('within the user’s own network works as before', async () => {
		const local = 'http://192.168.1.5/a'
		const target = 'http://192.168.1.5/b.mp4'
		const run = vi.fn(async (request: {url: string}) => (request.url === local ? redirect(target) : info(target)))
		const result = await new ProbeService({run} as never).probe(local, {kind: 'interactive', playlistMode: 'video'})
		expect(result.ok).toBe(true)
		expect(run).toHaveBeenCalledTimes(2)
	})
})
