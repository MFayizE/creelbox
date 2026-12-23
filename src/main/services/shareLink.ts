// Finds the page behind a share or short link (instagram.com/share/…, redd.it/…,
// b23.tv/…) that yt-dlp has no extractor for. Every hop is checked before it is
// asked: a site must never lead Creelbox into the user's own network.

import {lookup, type LookupAddress} from 'node:dns'
import {request} from 'node:https'
import type {LookupFunction} from 'node:net'
import log from 'electron-log/main.js'
import {isPrivateHostname, isPublicAddress} from './privateHostname.js'

const logger = log.scope('share-link')

export const MAX_HOPS = 8
const BUDGET_MS = 15_000
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
// Where sites send a visitor who is not signed in, away from the page itself.
const SIGN_IN_PATH = /\/(?:log-?in|sign-?in|checkpoint|consent)(?:[/._-]|$)/i

export type ResolveShareLink = (url: string, signal: AbortSignal) => Promise<string | null>

export interface ShareLinkNet {
	// Where the page sends its visitors, or null when it stays.
	ask(url: URL, signal: AbortSignal): Promise<string | null>
	addresses(host: string): Promise<string[]>
}

/** A host with an address that is not public, or with none at all. */
export class PrivateHostError extends Error {
	constructor() {
		super('Not a public host')
		this.name = 'PrivateHostError'
	}
}

type Resolver = (host: string, options: {all: true}, back: (error: Error | null, answers: LookupAddress[]) => void) => void

// The lookup of the connection itself, so the address that is checked is the one
// connected to and a second lookup cannot give another (DNS rebinding). One
// address that is not public is enough to refuse the host.
export function checkedLookup(resolve: Resolver): LookupFunction {
	return (host, options, back) => {
		resolve(host, {all: true}, (error, answers) => {
			const [first] = answers ?? []
			const refusal = error ?? (first && answers.every(({address}) => isPublicAddress(address)) ? null : new PrivateHostError())
			if (refusal || !first) back(refusal, '', 0)
			else if (options.all) back(null, answers)
			else back(null, first.address, first.family)
		})
	}
}

const secureLookup = checkedLookup(lookup)

const HTTPS: ShareLinkNet = {
	ask: async (url, signal) =>
		new Promise((resolve, reject) => {
			// `agent: false`: a connection of its own, always through the lookup above.
			const asked = request(url, {agent: false, lookup: secureLookup, signal, headers: {'user-agent': USER_AGENT, accept: 'text/html,*/*;q=0.8'}}, response => {
				const {statusCode = 0, headers} = response
				response.destroy()
				resolve(statusCode >= 300 && statusCode < 400 && headers.location ? Buffer.from(headers.location, 'latin1').toString('utf8') : null)
			})
			asked.on('error', reject)
			asked.end()
		}),
	addresses: async host => new Promise((resolve, reject) => lookup(host, {all: true}, (error, answers) => (error ? reject(error) : resolve(answers.map(({address}) => address)))))
}

// A web page without a login, on a host whose name is not already private.
function webPage(link: string, from?: URL): URL | null {
	if (!URL.canParse(link, from)) return null
	const url = new URL(link, from)
	return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password && !isPrivateHostname(url.hostname) ? url : null
}

/** The last page `link` leads to before any sign-in page, or null when it leads nowhere or somewhere it must not. */
export async function resolveShareLink(link: string, signal: AbortSignal, net: ShareLinkNet = HTTPS): Promise<string | null> {
	const budget = AbortSignal.any([signal, AbortSignal.timeout(BUDGET_MS)])
	let current = webPage(link)
	if (!current) return null
	const start = current.href
	let page: string | null = null
	try {
		for (let hop = 0; hop < MAX_HOPS; hop++) {
			// Plain http can be answered by anyone on the way, so it is never asked.
			if (current.protocol !== 'https:') return page
			const location = await net.ask(current, budget)
			if (!location) return page
			const next = webPage(location, current)
			const addresses = next ? await net.addresses(next.hostname.replace(/^\[|\]$/g, '')) : []
			if (!next || addresses.length === 0 || !addresses.every(isPublicAddress)) {
				logger.warn('Share link refused: it leads to a place no site may', {host: current.hostname, hop})
				return null
			}
			if (SIGN_IN_PATH.test(next.pathname)) return page
			page = next.href === start ? null : next.href
			current = next
		}
		logger.warn('Share link refused: it leads on without end', {host: current.hostname})
		return null
	} catch (error) {
		if (error instanceof PrivateHostError) {
			logger.warn('Share link refused: its host turned out to be private', {host: current.hostname})
			return null
		}
		// The last page that was reached and checked, if any, is the best answer there is.
		logger.info('Share link not followed', {host: current.hostname, message: error instanceof Error ? error.message : String(error)})
		return page
	}
}
