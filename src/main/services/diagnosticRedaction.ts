import {redactText} from 'yt-dlp-bridge/redaction'

// yt-dlp's switch for unredacted debug logs must never reach a log that leaves the machine.
const ALWAYS_REDACT = {}

// Scrubs what a log must not carry once it leaves the machine: the account name
// inside user folder paths and credential-like values. yt-dlp-bridge's redactText
// owns the yt-dlp secrets (PoT and visitor values, bearer and cookie headers,
// signed-URL sig/signature/expire); the rest are app-side names. Shared by the
// feedback upload and the diagnostics file so both publish the same thing.
function redactSegment(segment: string): string {
	const scrubUserinfo = segment.includes('://') && segment.includes('@')
	const prepared = (scrubUserinfo ? segment.replace(/\b([a-z][a-z0-9+.-]{0,15}:\/\/)[^/@\s"':]{1,512}:[^/@\s"']{0,512}@/gi, '$1<redacted>@') : segment)
		.replace(/\/home\/[^/\s"']+/g, '/home/<user>')
		.replace(/\/Users\/[^/\s"']+/g, '/Users/<user>')
		// Windows paths are case-insensitive and appear single- or JSON double-escaped.
		.replace(/([A-Z]:(?:\\\\|\\)Users(?:\\\\|\\))[^\\\r\n"']+/gi, '$1<user>')
		.replace(/([?&](?:access_)?token=)[^&\s"']+/gi, '$1<redacted>')
		.replace(/([?&](?:api_)?key=)[^&\s"']+/gi, '$1<redacted>')
		.replace(/([?&](?:password|passwd|secret|session|auth|cookie)=)[^&\s"']+/gi, '$1<redacted>')
		// Bounded suffix-style secret query names (linear time, no backtracking).
		.replace(/([?&][a-z0-9_-]{1,40}(?:token|secret|password|passwd|api_key|apikey|signature|lsig|cookie)=)[^&\s"']+/gi, '$1<redacted>')
		// googlevideo carries the PoT token, a second signature and the user's public
		// IP address as `pot`, `lsig`, `ip`, `client_ip`, `clientip`.
		.replace(/([?&](?:pot|lsig|ip|client_ip|clientip)=)[^&\s"']+/gi, '$1<redacted>')
		// URL-encoded nested signed links (e.g. %26ip%3D1.2.3.4%26sig%3D...).
		.replace(/(%(?:26|3F)(?:ip|client_ip|clientip|sig|signature|lsig|pot|token|access_token|refresh_token|api_key|key|auth|password|passwd|secret|session|cookie|expire|expires)%3D)(?:(?!%26|%3F)[^&\s"'])+/gi, '$1<redacted>')
		// Its HLS URLs carry the signed values as path parts: /ip/<address>/sig/<value>/.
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
