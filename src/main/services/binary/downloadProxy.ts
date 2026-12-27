import {setTimeout as delay} from 'node:timers/promises'
import log from 'electron-log/main.js'
import {parseProxySetting} from '@main/utils/proxyUrl.js'

// The proxy the tool downloads (yt-dlp, FFmpeg and their index) go through.
// make-fetch-happen knows only the proxy environment variables, which a desktop
// app rarely gets: on a network that needs a proxy the first set-up could not
// finish, although the browser worked and Settings named a proxy.

const logger = log.scope('binary-downloader')

// A proxy script the network never delivers must not hold up the set-up.
const SYSTEM_PROXY_TIMEOUT_MS = 5_000

// Chromium answers in the form of a proxy script: `PROXY host:8080; DIRECT`.
const PAC_SCHEMES: Readonly<Record<string, string>> = {PROXY: 'http', HTTPS: 'https', SOCKS: 'socks4', SOCKS5: 'socks5h'}

export interface DownloadProxySources {
	/** The proxy from Settings, as typed. */
	appProxyUrl: () => string | undefined
	/** What the system would use for an address, as a proxy script's answer. */
	systemProxy: (url: string) => Promise<string>
}

let sources: DownloadProxySources | null = null

export function configureDownloadProxy(next: DownloadProxySources | null): void {
	sources = next
}

function firstPacProxy(answer: string): string | undefined {
	const [scheme = '', address] = (answer.split(';')[0] ?? '').trim().split(/\s+/)
	const protocol = PAC_SCHEMES[scheme.toUpperCase()]
	return protocol && address ? `${protocol}://${address}` : undefined
}

async function systemProxyFor(url: string, ask: DownloadProxySources['systemProxy']): Promise<string | undefined> {
	const timeout = new AbortController()
	try {
		return firstPacProxy(await Promise.race([ask(url), delay(SYSTEM_PROXY_TIMEOUT_MS, 'DIRECT', {signal: timeout.signal})]))
	} catch (error) {
		logger.warn('The system proxy could not be read', {error: error instanceof Error ? error.message : String(error)})
		return undefined
	} finally {
		timeout.abort()
	}
}

export interface DownloadProxyOptions {
	proxy?: string
	noProxy?: string[]
}

// The user's own proxy covers every address, so the exceptions in the
// environment do not apply to it. With neither proxy the environment still counts.
export async function downloadProxyOptions(url: string): Promise<DownloadProxyOptions> {
	if (!sources) return {}
	const app = parseProxySetting(sources.appProxyUrl())
	if (app.kind === 'proxy') return {proxy: app.url, noProxy: []}
	const proxy = await systemProxyFor(url, sources.systemProxy)
	return proxy === undefined ? {} : {proxy}
}
