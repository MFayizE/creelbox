import {cleanUrl} from './cleanUrl.js'
import type {BulkUrlKind, BulkUrlRejectReason} from './schemas.js'
import {isYouTubeHostname} from './sites/youtubeHost.js'
import {classifyBulkUrlIntent, deriveUrlIntentLabel, extractUrlIntentYouTubeVideoId, isObviousSingleUrlIntent, isYouTubeSearchLink, type UrlIntent, urlIntentBulkLabel} from './urlIntent.js'

export interface BulkUrlAccepted {
	url: string
	kind: BulkUrlKind
	intent: UrlIntent
}

export interface BulkUrlRejected {
	id: string
	url: string
	reason: BulkUrlRejectReason
}

export interface BulkUrlParseResult {
	accepted: BulkUrlAccepted[]
	rejected: BulkUrlRejected[]
	duplicateCount: number
	nonMediaCount: number
	invalidCount: number
	ignoredCount: number
}

// `,` and `;` are valid inside a URL, so they end a link only where the next
// link starts; one that ends a link in prose is trimmed as trailing punctuation.
// An apostrophe is valid too (`John's-video.mp4`), but only with more of the
// link after it: one before a space, a closer or a separator ends the link
// (`'https://a','title'`), and a possessive `'s` ending it is the sentence's.
const URL_RE = /https?:\/\/(?:[^\s,;|<>"'`]|'(?=[^\s,;|<>"'`)\]])|[,;](?!\s*['"]?https?:\/\/))+/gi
const TRAILING_PUNCTUATION_CHARS = new Set([')', ']', '.', ',', ';', ':', "'"])
const MAX_BULK_URL_INPUT_CHARS = 512 * 1024
export const MAX_URL_LENGTH = 8192
const KNOWN_VIDEO_HOST_SUFFIXES = ['vimeo.com', 'twitch.tv', 'tiktok.com', 'instagram.com', 'x.com', 'twitter.com', 'reddit.com', 'soundcloud.com', 'dailymotion.com', 'bilibili.com', 'facebook.com'] as const
const OBVIOUS_NON_MEDIA_FILE_EXTENSIONS = new Set([
	'7z',
	'apk',
	'avif',
	'bmp',
	'bz2',
	'cab',
	'css',
	'csv',
	'deb',
	'dmg',
	'doc',
	'docx',
	'eot',
	'exe',
	'gif',
	'gz',
	'heic',
	'heif',
	'ico',
	'iso',
	'jfif',
	'jpeg',
	'jpg',
	'js',
	'json',
	'map',
	'mjs',
	'msi',
	'odp',
	'ods',
	'odt',
	'otf',
	'pdf',
	'png',
	'ppt',
	'pptx',
	'rar',
	'rpm',
	'rtf',
	'svg',
	'tar',
	'tgz',
	'tif',
	'tiff',
	'ttf',
	'txt',
	'txz',
	'wasm',
	'webp',
	'woff',
	'woff2',
	'xls',
	'xlsx',
	'xml',
	'xz',
	'zip'
])

// A query, no fragment after it, and an `=` in its last parameter. A YouTube
// search's parameters part only at `&`, as URLSearchParams reads them: a `;` in
// its query is text.
function endsInQueryValue(url: string): boolean {
	const queryStart = url.indexOf('?')
	if (queryStart < 0 || url.includes('#', queryStart)) return false
	const query = url.slice(queryStart + 1)
	const separator = isYouTubeSearchLink(url) ? query.lastIndexOf('&') : Math.max(query.lastIndexOf('&'), query.lastIndexOf(';'))
	return query.slice(separator + 1).includes('=')
}

// A YouTube link other than a search, whose query is free text: its ids and
// values never hold an apostrophe nor end in `!` or `?`.
function isYouTubeIdLink(url: string): boolean {
	try {
		return isYouTubeHostname(new URL(url).hostname) && !isYouTubeSearchLink(url)
	} catch {
		return false
	}
}

function hasTrailingPunctuation(token: string): boolean {
	return token.length > 0 && TRAILING_PUNCTUATION_CHARS.has(token[token.length - 1])
}

// A final `'s` is the sentence's possessive, except in a YouTube search's query
// value (`?search_query=it's`).
function trimPossessive(token: string): string {
	if (token.length < 2 || token[token.length - 2] !== "'" || (token[token.length - 1] !== 's' && token[token.length - 1] !== 'S')) return token
	const rest = token.slice(0, -2)
	return isYouTubeSearchLink(rest) && endsInQueryValue(rest) && !hasTrailingPunctuation(rest) ? token : rest
}

// A `!` or `?` run after a link is the sentence's, unless it ends a query value
// (`?q=what?`) right after the value itself, not after a closing `)` or quote.
// After a YouTube link other than a search it is always the sentence's.
function trimSentenceMarks(token: string): string {
	let end = token.length
	while (end > 0 && (token[end - 1] === '!' || token[end - 1] === '?')) end--
	if (end === token.length) return token
	const rest = token.slice(0, end)
	return endsInQueryValue(rest) && !hasTrailingPunctuation(rest) && !isYouTubeIdLink(rest) ? token : rest
}

// An apostrophe ends a YouTube link other than a search. The whole token decides
// whether it is a search: its `search_query=` may follow the apostrophe.
function cutYouTubeAtApostrophe(token: string): string {
	const apostrophe = token.indexOf("'")
	return apostrophe >= 0 && isYouTubeIdLink(token.slice(0, apostrophe)) && !isYouTubeSearchLink(token) ? token.slice(0, apostrophe) : token
}

function stripTrailingPunctuation(value: string): string {
	let end = value.length
	let openParens = 0
	let closeParens = 0
	for (const char of value) {
		if (char === '(') openParens++
		else if (char === ')') closeParens++
	}
	while (end > 0) {
		const ch = value[end - 1]
		if (!TRAILING_PUNCTUATION_CHARS.has(ch)) break
		if (ch === ')') {
			if (closeParens <= openParens) break
			closeParens--
		}
		end--
	}
	return end === value.length ? value : value.slice(0, end)
}

function trimUrlToken(token: string): string {
	let trimmed = cutYouTubeAtApostrophe(token)
	for (;;) {
		const next = trimSentenceMarks(trimPossessive(stripTrailingPunctuation(trimmed)))
		if (next === trimmed) return trimmed
		trimmed = next
	}
}

function decodedPathname(url: URL): string {
	try {
		return decodeURIComponent(url.pathname)
	} catch {
		return url.pathname
	}
}

function isKnownVideoHost(hostname: string): boolean {
	const lower = hostname.toLowerCase()
	if (isYouTubeHostname(lower)) return true
	return KNOWN_VIDEO_HOST_SUFFIXES.some(suffix => lower === suffix || lower.endsWith(`.${suffix}`))
}

function isObviouslyNonMediaUrl(url: string): boolean {
	try {
		const parsed = new URL(url)
		if (isKnownVideoHost(parsed.hostname)) return false
		const lastPathSegment = decodedPathname(parsed).replace(/\/+$/, '').split('/').pop()?.toLowerCase() ?? ''
		if (lastPathSegment.startsWith('@')) return false
		const dot = lastPathSegment.lastIndexOf('.')
		if (dot <= 0) return false
		const extension = lastPathSegment.slice(dot + 1)
		return OBVIOUS_NON_MEDIA_FILE_EXTENSIONS.has(extension)
	} catch {
		return false
	}
}

export function classifyBulkUrlKind(url: string): BulkUrlKind {
	return urlIntentBulkLabel(classifyBulkUrlIntent(url))
}

export function isClearlyIndividualYouTubeUrl(url: string): boolean {
	return isObviousSingleUrlIntent(classifyBulkUrlIntent(url))
}

export function extractYouTubeVideoId(url: string): string | null {
	return extractUrlIntentYouTubeVideoId(classifyBulkUrlIntent(url))
}

export function deriveBulkUrlLabel(url: string): string | null {
	return deriveUrlIntentLabel(url)
}

export function parseBulkUrls(raw: string): BulkUrlParseResult {
	const bounded = raw.length > MAX_BULK_URL_INPUT_CHARS ? raw.slice(0, MAX_BULK_URL_INPUT_CHARS) : raw
	const accepted: BulkUrlAccepted[] = []
	const rejected: BulkUrlRejected[] = []
	const seen = new Set<string>()
	let duplicateCount = 0
	let nonMediaCount = 0
	let invalidCount = 0
	let rejectedIndex = 0

	for (const match of bounded.matchAll(URL_RE)) {
		const rawToken = match[0]
		const trimmed = trimUrlToken(rawToken)
		if (trimmed.length > MAX_URL_LENGTH) {
			invalidCount++
			continue
		}
		const cleaned = cleanUrl(trimmed)

		if (!URL.canParse(cleaned)) {
			invalidCount++
			continue
		}

		if (isObviouslyNonMediaUrl(cleaned)) {
			nonMediaCount++
			continue
		}

		if (seen.has(cleaned)) {
			duplicateCount++
			rejectedIndex++
			rejected.push({id: `rejected-${rejectedIndex}`, url: cleaned, reason: 'duplicate'})
			continue
		}

		seen.add(cleaned)
		const intent = classifyBulkUrlIntent(cleaned)
		accepted.push({url: cleaned, kind: urlIntentBulkLabel(intent), intent})
	}

	return {accepted, rejected, duplicateCount, nonMediaCount, invalidCount, ignoredCount: rejected.length + nonMediaCount + invalidCount}
}
