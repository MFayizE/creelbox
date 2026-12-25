import {youtubeShowPlaylistUrl, youtubeVideoInListWatchUrl} from './sites/youtube.js'
import {isYouTubeHostname} from './sites/youtubeHost.js'

// Strip embedded whitespace before URL cleaning runs — URLs copied from
// word-wrapped terminals/chat arrive with newlines mid-path that encode
// as %20 and mangle IDs.
const WHITESPACE_RE = /\s+/g

// Common tracking parameters handled synchronously before the full ClearURLs catalog loads lazily.
const TRACKING_PARAMS = new Set(['fbclid', 'gclid', 'yclid', 'dclid', 'mc_cid', 'mc_eid', 'igsh', 'ref_src', '_hsenc', '_hsmi'])
// Parameters that are tracking on YouTube hosts but may be meaningful on other sites.
const YOUTUBE_TRACKING_PARAMS = new Set(['si', 'pp', 'feature'])
const YOUTUBE_REDIRECT_HOSTS = new Set(['www.youtube.com', 'youtube.com', 'm.youtube.com'])
const MAX_CLEAN_URL_CACHE = 2000

const cleanUrlCache = new Map<string, string>()

type SanitizerFn = ReturnType<typeof import('@url-sanitize/core').compileSanitizer>

let compiledSanitizer: SanitizerFn | null = null
let catalogLoadPromise: Promise<void> | null = null

function rememberCleaned(key: string, value: string): string {
	if (cleanUrlCache.size >= MAX_CLEAN_URL_CACHE) {
		const oldest = cleanUrlCache.keys().next().value
		if (oldest !== undefined) cleanUrlCache.delete(oldest)
	}
	cleanUrlCache.set(key, value)
	return value
}

/**
 * Loads `@url-sanitize/core` + `@url-sanitize/clearurls` off the startup critical path
 * so initial boot avoids parsing/compiling the ~376 KB ruleset & PSL trie eagerly.
 */
export async function ensureCleanUrlReady(): Promise<void> {
	if (compiledSanitizer) return
	catalogLoadPromise ??= Promise.all([import('@url-sanitize/core'), import('@url-sanitize/clearurls')])
		.then(([{compileSanitizer}, {clearurlsCatalog}]) => {
			compiledSanitizer = compileSanitizer(clearurlsCatalog)
			// Drop fallback-cleaned entries so subsequent calls use the full ruleset.
			cleanUrlCache.clear()
		})
		.catch(() => {
			catalogLoadPromise = null
		})
	return catalogLoadPromise
}

function fastStripTracking(input: string): string {
	let parsed: URL
	try {
		parsed = new URL(input)
	} catch {
		return input
	}
	if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return input

	if (YOUTUBE_REDIRECT_HOSTS.has(parsed.hostname) && parsed.pathname === '/redirect') {
		const target = parsed.searchParams.get('q')
		if (target && /^https?:\/\//i.test(target)) {
			return fastStripTracking(target)
		}
	}

	const onYouTube = isYouTubeHostname(parsed.hostname)
	for (const key of [...parsed.searchParams.keys()]) {
		if (key.startsWith('utm_') || TRACKING_PARAMS.has(key) || (onYouTube && YOUTUBE_TRACKING_PARAMS.has(key))) {
			parsed.searchParams.delete(key)
		}
	}
	return parsed.toString()
}

export function cleanUrl(url: string): string {
	const collapsed = url.replace(WHITESPACE_RE, '')
	const cached = cleanUrlCache.get(collapsed)
	if (cached !== undefined) return cached

	let cleaned: string
	if (compiledSanitizer) {
		const result = compiledSanitizer(collapsed)
		// 'blocked' has no .url; domainBlocking=false by default so unreachable.
		cleaned = result.kind === 'blocked' ? url : result.url
	} else {
		cleaned = fastStripTracking(collapsed)
	}
	// Every way a link comes in passes here, so an address yt-dlp misreads is
	// swapped for the one it reads right before anything classifies or probes it.
	const finalUrl = youtubeShowPlaylistUrl(cleaned) ?? youtubeVideoInListWatchUrl(cleaned) ?? cleaned
	return rememberCleaned(collapsed, finalUrl)
}
