import {redactText} from 'yt-dlp-bridge/redaction'

// yt-dlp's switch for unredacted debug logs must never reach a log that leaves the machine.
const ALWAYS_REDACT = {}

// The only query values a log keeps: they name the video, the playlist and the
// stream format a report is about. Every site invents its own names for a key to
// a private video (Vimeo's `h`, Drive's `resourcekey`, `pwd`, `hash`, `hdnts`,
// `Policy`), so a list of names to hide is never complete.
const KEPT_QUERY_VALUES: ReadonlySet<string> = new Set(['v', 'list', 'itag'])

const LINK = /\b[a-z][a-z0-9+.-]{0,15}:\/\/[^\s"'<>]+/gi
// Links that carry their key in the path: a Telegram invitation, and a Vimeo
// video that is not listed (vimeo.com/<id>/<key>).
const KEY_IN_PATH = /^([a-z]+:\/\/(?:[a-z0-9-]+\.)?(?:(?:t|telegram)\.me\/(?:\+|joinchat\/)|vimeo\.com\/(?:video\/)?\d+\/))[^/]+/i
const LOGIN = /^([a-z][a-z0-9+.-]*:\/\/)[^/@]*@/i
// A query without its link, as in a request line. The narrow set of characters
// keeps yt-dlp's format rules (`[height<=?1080][ext=mp4]`) out of it.
const LOOSE_QUERY_VALUE = /([?&])([a-z0-9_.~-]{1,64})=[^&\s"']+/gi

function redactQueryPair(pair: string): string {
	const end = pair.indexOf('=')
	if (end < 0) return pair === '' ? pair : '<redacted>'
	const name = pair.slice(0, end)
	return KEPT_QUERY_VALUES.has(name) ? pair : `${name}=<redacted>`
}

function redactLink(link: string): string {
	const [address = '', ...fragment] = link.split('#')
	const [page = '', ...query] = address.split('?')
	const kept = query.length === 0 ? '' : `?${query.join('?').split('&').map(redactQueryPair).join('&')}`
	return `${page.replace(LOGIN, '$1<redacted>@').replace(KEY_IN_PATH, '$1<redacted>')}${kept}${fragment.length === 0 ? '' : '#<redacted>'}`
}

/** Takes everything out of the links in a text that could open a private video or account. */
export function redactLinks(text: string): string {
	return text.replace(LINK, redactLink)
}

/** One link as a log line may hold it. */
export function safeUrlForLog(value: string): string {
	return URL.canParse(value) ? redactLink(value) : '<invalid-url>'
}

// Scrubs what a log must not carry once it leaves the machine: the account name
// inside user folder paths and credential-like values. yt-dlp-bridge's redactText
// owns the yt-dlp secrets (PoT and visitor values, bearer and cookie headers,
// signed-URL sig/signature/expire); the rest are app-side names. Shared by the
// feedback upload and the diagnostics file so both publish the same thing.
function redactSegment(segment: string): string {
	const prepared = redactLinks(segment)
		.replace(LOOSE_QUERY_VALUE, (match: string, start: string, name: string) => (KEPT_QUERY_VALUES.has(name) ? match : `${start}${name}=<redacted>`))
		.replace(/\/home\/[^/\s"']+/g, '/home/<user>')
		.replace(/\/Users\/[^/\s"']+/g, '/Users/<user>')
		// Windows paths are case-insensitive and appear single- or JSON double-escaped.
		.replace(/([A-Z]:(?:\\\\|\\)Users(?:\\\\|\\))[^\\\r\n"']+/gi, '$1<user>')
		// URL-encoded nested signed links (e.g. %26ip%3D1.2.3.4%26sig%3D...).
		.replace(/(%(?:26|3F)(?:ip|client_ip|clientip|sig|signature|lsig|pot|token|access_token|refresh_token|api_key|key|auth|password|passwd|secret|session|cookie|expire|expires)%3D)(?:(?!%26|%3F)[^&\s"'])+/gi, '$1<redacted>')
		// googlevideo's HLS URLs carry the signed values as path parts: /ip/<address>/sig/<value>/.
		.replace(/(\/(?:ip|sig|signature|lsig|pot|expire)\/)[^/?&\s"']+/gi, '$1<redacted>')
	return redactText(prepared, '<redacted>', ALWAYS_REDACT)
}

export function redactDiagnosticLog(value: string): string {
	// Redact quote-delimited segments separately so trailing quotes in JSON logs are never consumed.
	return value
		.split(/((?:\\)?["'])/)
		.map((part, index) => (index % 2 === 0 ? redactSegment(part) : part))
		.join('')
}
