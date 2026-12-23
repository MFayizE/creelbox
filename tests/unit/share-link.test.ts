import {createServer, type IncomingHttpHeaders, type Server} from 'node:http'
import {request} from 'node:https'
import type {AddressInfo} from 'node:net'
import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import {isPublicAddress} from '@main/services/privateHostname.js'
import {checkedLookup, MAX_HOPS, PrivateHostError, resolveShareLink, type ShareLinkNet} from '@main/services/shareLink.js'

const SHARE = 'https://short.test/abc'
const PAGE = 'https://video.test/watch/1'
const PUBLIC = '93.184.216.34'

function net(hops: Record<string, string | null>, names: Record<string, string[]> = {}): ShareLinkNet & {ask: ReturnType<typeof vi.fn<ShareLinkNet['ask']>>} {
	return {ask: vi.fn<ShareLinkNet['ask']>(async url => hops[url.href] ?? null), addresses: async host => names[host] ?? [PUBLIC]}
}
const resolve = (url: string, using: ShareLinkNet): Promise<string | null> => resolveShareLink(url, new AbortController().signal, using)

describe('isPublicAddress', () => {
	it.each([
		'127.0.0.1',
		'0.0.0.0',
		'10.0.0.1',
		'172.16.0.1',
		'192.168.1.1',
		'169.254.169.254',
		'100.64.0.1',
		'192.0.2.1',
		'198.51.100.1',
		'203.0.113.1',
		'198.18.0.1',
		'224.0.0.1',
		'240.0.0.1',
		'255.255.255.255',
		'::',
		'::1',
		'fe80::1',
		'fec0::1',
		'fc00::1',
		'ff02::1',
		'ff0e::1',
		'2001:db8::1',
		'::ffff:127.0.0.1',
		'::ffff:169.254.169.254',
		'::127.0.0.1',
		'64:ff9b::7f00:1',
		'64:ff9b::a9fe:a9fe',
		'2002:7f00:1::1',
		'example.com',
		''
	])('%s is not', address => {
		expect(isPublicAddress(address)).toBe(false)
	})
	it.each([PUBLIC, '8.8.8.8', '172.32.0.1', '100.128.0.1', '2606:4700::1111', '::ffff:8.8.8.8', '64:ff9b::808:808'])('%s is', address => {
		expect(isPublicAddress(address)).toBe(true)
	})
})

describe('resolveShareLink', () => {
	it('gives the page behind a share link', async () => {
		expect(await resolve(SHARE, net({[SHARE]: PAGE}))).toBe(PAGE)
		expect(await resolve(SHARE, net({[SHARE]: '/watch/2'}))).toBe('https://short.test/watch/2')
	})

	it('goes on to the last page before a login page, which it never asks', async () => {
		const using = net({[SHARE]: 'https://m.video.test/go', 'https://m.video.test/go': PAGE, [PAGE]: 'https://video.test/login/?next=x'})
		expect(await resolve(SHARE, using)).toBe(PAGE)
		expect(using.ask.mock.calls.map(([url]) => url.href)).toEqual([SHARE, 'https://m.video.test/go', PAGE])
	})

	it('has nothing to give for a link that leads nowhere, or straight to a login page', async () => {
		expect(await resolve(SHARE, net({}))).toBeNull()
		expect(await resolve(SHARE, net({[SHARE]: 'https://video.test/accounts/login/'}))).toBeNull()
	})

	it.each(['127.0.0.1', '10.0.0.1', '169.254.169.254', '100.64.0.1', '::1', 'fc00::1', '::ffff:127.0.0.1'])('never follows a site into a private network (%s)', async address => {
		const using = net({[SHARE]: 'https://a.test/', 'https://a.test/': 'https://inside.test/'}, {'inside.test': [PUBLIC, address]})
		expect(await resolve(SHARE, using)).toBeNull()
		expect(using.ask).toHaveBeenCalledTimes(2)
	})

	it.each(['http://127.0.0.1/', 'https://[::1]/', 'https://[::ffff:127.0.0.1]/', 'https://2130706433/', 'https://localhost/', 'https://api.internal/', 'file:///etc/passwd', 'ftp://a.test/', 'javascript:alert(1)', 'data:text/html,x', 'gopher://a.test/', 'https://me:secret@video.test/', 'https://'])(
		'refuses %s as a target',
		async target => {
			const using = net({[SHARE]: target})
			expect(await resolve(SHARE, using)).toBeNull()
			expect(using.ask).toHaveBeenCalledTimes(1)
		}
	)

	it.each(['http://short.test/abc', 'https://127.0.0.1/x', 'file:///x', 'not a link'])('asks nobody about %s', async url => {
		const using = net({[url]: PAGE})
		expect(await resolve(url, using)).toBeNull()
		expect(using.ask).not.toHaveBeenCalled()
	})

	it('a plain http page can be the answer but is never asked', async () => {
		const using = net({[SHARE]: 'http://video.test/watch/1'})
		expect(await resolve(SHARE, using)).toBe('http://video.test/watch/1')
		expect(using.ask).toHaveBeenCalledTimes(1)
	})

	it.each(['https://nowhere.test/', 'http://nowhere.test/'])('refuses %s when its name has no address at all', async target => {
		const using = net({[SHARE]: PAGE, [PAGE]: target}, {'nowhere.test': []})
		expect(await resolve(SHARE, using)).toBeNull()
		expect(using.ask).toHaveBeenCalledTimes(2)
	})

	it('refuses the whole link when a name turns private between the check and the connection', async () => {
		const ask = async (url: URL): Promise<string> => (url.href === SHARE ? PAGE : Promise.reject(new PrivateHostError()))
		expect(await resolve(SHARE, {ask, addresses: async () => [PUBLIC]})).toBeNull()
	})

	it('cuts an endless chain', async () => {
		let n = 0
		const ask = vi.fn(async () => `https://loop.test/${n++}`)
		expect(await resolve(SHARE, {ask, addresses: async () => [PUBLIC]})).toBeNull()
		expect(ask).toHaveBeenCalledTimes(MAX_HOPS)
	})

	it('a failed request or name leaves the link as it was', async () => {
		const fails = async (): Promise<never> => Promise.reject(new Error('no route'))
		expect(await resolve(SHARE, {ask: fails, addresses: async () => [PUBLIC]})).toBeNull()
		expect(await resolve(SHARE, {ask: fails, addresses: fails})).toBeNull()
		// A page that answers yt-dlp but not Creelbox is still the page.
		const ask = async (url: URL): Promise<string> => (url.href === SHARE ? PAGE : fails())
		expect(await resolve(SHARE, {ask, addresses: async () => [PUBLIC]})).toBe(PAGE)
	})
})

describe('checkedLookup', () => {
	const look = (answers: {address: string; family: number}[], all: boolean): Promise<unknown[]> => new Promise(done => checkedLookup((_host, _options, back) => back(null, answers))('a.test', {all}, (...result: unknown[]) => done(result)))

	it('gives the connection only addresses it checked', async () => {
		const good = {address: PUBLIC, family: 4}
		expect(await look([good], true)).toEqual([null, [good]])
		expect(await look([good], false)).toEqual([null, PUBLIC, 4])
		expect((await look([good, {address: '10.0.0.1', family: 4}], true))[0]).toBeInstanceOf(PrivateHostError)
		expect((await look([], true))[0]).toBeInstanceOf(PrivateHostError)
	})

	it('tells a private host from a name that was not found', async () => {
		const failed = new Error('not found')
		const [error] = await new Promise<unknown[]>(done => checkedLookup((_host, _options, back) => back(failed, []))('a.test', {all: true}, (...result: unknown[]) => done(result)))
		expect(error).toBe(failed)
	})

	it('has its refusal reach whoever asked for the page', async () => {
		const lookup = checkedLookup((_host, _options, back) => back(null, [{address: '127.0.0.1', family: 4}]))
		const error = await new Promise(done => request('https://a.test/', {agent: false, lookup}).on('error', done).end())
		expect(error).toBeInstanceOf(PrivateHostError)
	})
})

describe('the real connection', () => {
	let server: Server | undefined
	afterEach(() => server?.close())

	it('does not reach this machine under a public-looking name', async () => {
		const seen: IncomingHttpHeaders[] = []
		server = createServer((request, response) => {
			seen.push(request.headers)
			response.end()
		})
		await new Promise<void>(done => server?.listen(0, '127.0.0.1', done))
		const {port} = server.address() as AddressInfo
		expect(await resolveShareLink(`https://localhost:${port}/`, new AbortController().signal)).toBeNull()
		expect(seen).toEqual([])
	})
})
