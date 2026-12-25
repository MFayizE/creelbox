import {lookup, type LookupAddress} from 'node:dns'
import {request as httpRequest} from 'node:http'
import {request as httpsRequest} from 'node:https'
import type {YtDlpFormat} from 'yt-dlp-bridge/info'
import {isPrivateHostname} from './privateHostname.js'
import {checkedLookup} from './shareLink.js'

// yt-dlp reports no size for some plain files (Instagram's and Facebook's
// combined MP4s, DASH streams of a site that gives no duration), though their
// server states it in one HEAD request. Asked only for plain http(s) files, a
// few at a time, within a short budget: a format whose server does not answer
// keeps no size, as before. The sizes come back apart from the formats, keyed
// by format id: they are for showing, and yt-dlp's own sort never sees them.

// Bytes per format id, for the formats whose server stated a length.
export type LookedUpSizes = ReadonlyMap<string, number>

// The file's length in bytes, or null when the server does not say.
export type HeadLength = (url: string, headers: Readonly<Record<string, string>>, signal: AbortSignal) => Promise<number | null>

export const SIZE_LOOKUP_MAX = 8
const SIZE_LOOKUP_BUDGET_MS = 4_000
// A manifest (HLS, DASH segments) answers with its own length, not the media's.
const PLAIN_PROTOCOLS: ReadonlySet<string> = new Set(['http', 'https'])

export function needsSizeLookup(format: YtDlpFormat): boolean {
	return format.filesize === undefined && format.filesize_approx === undefined && typeof format.url === 'string' && PLAIN_PROTOCOLS.has(format.protocol ?? '')
}

export async function lookUpMissingSizes(formats: readonly YtDlpFormat[], headLength: HeadLength, signal: AbortSignal, budgetMs: number = SIZE_LOOKUP_BUDGET_MS): Promise<LookedUpSizes> {
	const sizes = new Map<string, number>()
	const wanted = signal.aborted ? [] : formats.filter(format => needsSizeLookup(format) && format.format_id !== undefined).slice(0, SIZE_LOOKUP_MAX)
	if (wanted.length === 0) return sizes
	const budget = AbortSignal.any([signal, AbortSignal.timeout(budgetMs)])
	await Promise.all(
		wanted.map(async format => {
			const length = await headLength(format.url ?? '', format.http_headers ?? {}, budget).catch(() => null)
			if (length !== null && length > 0 && format.format_id !== undefined) sizes.set(format.format_id, length)
		})
	)
	return sizes
}

const MAX_REDIRECTS = 5

type HostResolver = (host: string, options: {all: true}, back: (error: Error | null, answers: LookupAddress[]) => void) => void

// A format URL comes from the site, not the user: one that points into the
// user's machine or network is never asked, neither by name nor after DNS resolution.
function parseAskableUrl(raw: string): URL | null {
	try {
		const parsed = new URL(raw)
		if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null
		if (parsed.username || parsed.password) return null
		return isPrivateHostname(parsed.hostname) ? null : parsed
	} catch {
		return null
	}
}

export interface HeadResponse {
	statusCode: number
	location: string | undefined
	contentLength: string | undefined
}

type HeadSender = (url: URL, headers: Readonly<Record<string, string>>, signal: AbortSignal) => Promise<HeadResponse | null>

export function createHeadLengthFetcher(resolve: HostResolver = lookup, sendOverride?: HeadSender): HeadLength {
	const secureLookup = checkedLookup(resolve)
	const sendHead: HeadSender =
		sendOverride ??
		((parsed, headers, signal) =>
			new Promise<HeadResponse | null>(done => {
				const send = parsed.protocol === 'https:' ? httpsRequest : httpRequest
				const req = send(parsed, {method: 'HEAD', agent: false, lookup: secureLookup, headers: {...headers}, signal}, res => {
					const location = typeof res.headers.location === 'string' ? res.headers.location : undefined
					const contentLength = typeof res.headers['content-length'] === 'string' ? res.headers['content-length'] : undefined
					res.destroy()
					done({statusCode: res.statusCode ?? 0, location, contentLength})
				})
				req.on('error', () => done(null))
				req.end()
			}))
	return async (url, headers, signal) => {
		let current = url
		for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
			const parsed = parseAskableUrl(current)
			if (!parsed) return null
			const response = await sendHead(parsed, headers, signal)
			if (!response) return null
			if (response.statusCode >= 300 && response.statusCode < 400) {
				if (!response.location) return null
				try {
					current = new URL(response.location, parsed).toString()
				} catch {
					return null
				}
				continue
			}
			if (response.statusCode < 200 || response.statusCode >= 300) return null
			const length = Number(response.contentLength)
			return Number.isSafeInteger(length) && length > 0 ? length : null
		}
		return null
	}
}

// One HEAD request, redirects followed as a download would, each hop and DNS answer checked before connecting.
export const fetchHeadLength: HeadLength = createHeadLengthFetcher(lookup)
