import {describe, expect, it} from 'vite-plus/test'
import {redactDiagnosticLog, safeUrlForLog} from '@main/services/diagnosticRedaction.js'

// Diagnostics leave the machine (feedback upload, a file attached to a public
// issue), so the account name inside a user folder path must never survive.
describe('redactDiagnosticLog', () => {
	it('removes the account name from Windows user paths whatever the drive letter case', () => {
		expect(redactDiagnosticLog('C:\\Users\\Alice Smith\\Downloads')).toBe('C:\\Users\\<user>\\Downloads')
		expect(redactDiagnosticLog('c:\\Users\\alice\\Downloads')).toBe('c:\\Users\\<user>\\Downloads')
		expect(redactDiagnosticLog('D:\\users\\alice\\Videos')).toBe('D:\\users\\<user>\\Videos')
	})

	it('removes the account name from macOS and Linux home paths', () => {
		expect(redactDiagnosticLog('/Users/alice/Downloads and /home/bob/Videos')).toBe('/Users/<user>/Downloads and /home/<user>/Videos')
	})

	it('removes credential-like URL query values', () => {
		expect(redactDiagnosticLog('https://example.com/a?token=abc&api_key=def&cookie=ghi&v=1')).toBe('https://example.com/a?token=<redacted>&api_key=<redacted>&cookie=<redacted>&v=1')
	})

	// googlevideo stream URLs carry the signature, its expiry and the PoT
	// token as query values; any of them ties a log to a session.
	it('removes signed media URL query values', () => {
		expect(redactDiagnosticLog('https://rr1.googlevideo.com/videoplayback?expire=1760000000&sig=AOq0Q&itag=18&pot=MnQx&lsig=AG3C')).toBe('https://rr1.googlevideo.com/videoplayback?expire=<redacted>&sig=<redacted>&itag=18&pot=<redacted>&lsig=<redacted>')
		expect(redactDiagnosticLog('https://cdn.example.com/v.mp4?signature=abc&expires=123&X-Amz-Signature=def')).toBe('https://cdn.example.com/v.mp4?signature=<redacted>&expires=<redacted>&X-Amz-Signature=<redacted>')
	})

	// A signed media URL also names the public address it was issued to.
	it('removes the public IP address from media URL query values', () => {
		expect(redactDiagnosticLog('https://rr1.googlevideo.com/videoplayback?ip=203.0.113.7&itag=18')).toBe('https://rr1.googlevideo.com/videoplayback?ip=<redacted>&itag=18')
		expect(redactDiagnosticLog('https://rr1.googlevideo.com/videoplayback?itag=18&ip=2001%3Adb8%3A%3A1&ipbits=0')).toBe('https://rr1.googlevideo.com/videoplayback?itag=18&ip=<redacted>&ipbits=<redacted>')
		expect(redactDiagnosticLog("from 'https://rr1.googlevideo.com/videoplayback?itag=18&ip=2001:db8::1':")).toBe("from 'https://rr1.googlevideo.com/videoplayback?itag=18&ip=<redacted>':")
	})

	// HLS manifests and segments carry the same values as path parts.
	it('removes signed values written as path parts of a media URL', () => {
		expect(redactDiagnosticLog('https://manifest.googlevideo.com/videoplayback/id/02185adc/itag/625/ip/203.0.113.7/sig/AE0s/expire/1700000000/pot/MnQx/lsig/AG3C/file/seg.ts')).toBe(
			'https://manifest.googlevideo.com/videoplayback/id/02185adc/itag/625/ip/<redacted>/sig/<redacted>/expire/<redacted>/pot/<redacted>/lsig/<redacted>/file/seg.ts'
		)
		expect(redactDiagnosticLog('/ip/2001:db8::1/sig/AE0s%3D%3D')).toBe('/ip/<redacted>/sig/<redacted>')
	})

	it('leaves links and paths without signed values alone', () => {
		const kept = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ https://example.com/clip/ipod/signal/expired/1 /srv/zip/a.zip'
		expect(redactDiagnosticLog(kept)).toBe(kept)
	})

	// Each site has its own name for the key to a private or unlisted video.
	it.each([
		['Vimeo', 'https://vimeo.com/123456789?h=9f8e7d6c5b', 'https://vimeo.com/123456789?h=<redacted>'],
		['Vimeo, key in the path', 'https://vimeo.com/123456789/9f8e7d6c5b?share=copy', 'https://vimeo.com/123456789/<redacted>?share=<redacted>'],
		['a password and a hash', 'https://user.example/v.mp4?pwd=hunter2&hash=abc123', 'https://user.example/v.mp4?pwd=<redacted>&hash=<redacted>'],
		['CloudFront', 'https://d1.cloudfront.net/v.mp4?Policy=eyJTd&Key-Pair-Id=K1&Signature=xx', 'https://d1.cloudfront.net/v.mp4?Policy=<redacted>&Key-Pair-Id=<redacted>&Signature=<redacted>'],
		['Akamai', 'https://x.akamaized.net/m.m3u8?hdnts=exp=17~acl=/*~hmac=deadbeef', 'https://x.akamaized.net/m.m3u8?hdnts=<redacted>'],
		['a time-limited link', 'https://files.example/v.mp4?st=TOKEN&e=1700000000', 'https://files.example/v.mp4?st=<redacted>&e=<redacted>'],
		['Amazon', 'https://cdn.example/v.mp4?access_token=SECRET&X-Amz-Security-Token=SECRET2', 'https://cdn.example/v.mp4?access_token=<redacted>&X-Amz-Security-Token=<redacted>'],
		['Google Drive', 'https://drive.google.com/file/d/1/view?resourcekey=0-abc&usp=sharing', 'https://drive.google.com/file/d/1/view?resourcekey=<redacted>&usp=<redacted>'],
		['a Telegram invitation', 'https://t.me/+AbCdEfInviteHash', 'https://t.me/+<redacted>'],
		['an old Telegram invitation', 'https://t.me/joinchat/AbCdEfInviteHash', 'https://t.me/joinchat/<redacted>'],
		['a login', 'https://user:pass@example.com/v', 'https://<redacted>@example.com/v'],
		['a login without a password', 'https://key123@example.com/v', 'https://<redacted>@example.com/v'],
		['a value without a name', 'https://files.example/v?AbCdEf', 'https://files.example/v?<redacted>'],
		['a part after #', 'https://files.example/v#key=AbCdEf', 'https://files.example/v#<redacted>'],
		['a link to the app', 'creelbox://add?url=https%3A%2F%2Fvimeo.com%2F1%3Fh%3D9f8e', 'creelbox://add?url=<redacted>'],
		['a video in a playlist', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123&si=AbCdEf', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123&si=<redacted>']
	])('keeps the key of %s out of an export', (_name, link, expected) => {
		expect(redactDiagnosticLog(`Probe started { url: '${link}' }`)).toBe(`Probe started { url: '${expected}' }`)
		expect(safeUrlForLog(link)).toBe(expected)
	})

	it('removes a query value that stands without its link', () => {
		expect(redactDiagnosticLog('GET /v.mp4?hdnts=exp=17~hmac=deadbeef&itag=18 HTTP/1.1')).toBe('GET /v.mp4?hdnts=<redacted>&itag=18 HTTP/1.1')
	})

	it('leaves the format rules of yt-dlp alone', () => {
		const rule = '-f bv*[height<=?1080][ext=mp4]+ba[abr>?64]/b[fps<=?60][ext=mp4]'
		expect(redactDiagnosticLog(rule)).toBe(rule)
	})

	it('has a fixed text for a link that is none', () => {
		expect(safeUrlForLog('not a link')).toBe('<invalid-url>')
	})

	it.each([
		['path parts', '/ip/'.repeat(8192)],
		['one long value', `/ip/${'1'.repeat(32_768)}`],
		['query starts', '?ip='.repeat(8192)],
		['link starts', 'http://'.repeat(4681)],
		['one long link', `https://a.example/?${'a=b&'.repeat(8192)}`],
		['logins', `https://${'a@'.repeat(16_384)}`],
		['slashes', '/'.repeat(32_768)]
	])('stays fast on 32 KB of %s', (_name, text) => {
		const started = performance.now()
		redactDiagnosticLog(text)
		expect(performance.now() - started).toBeLessThan(250)
	})

	it('removes PoT and visitor values passed as yt-dlp extractor args', () => {
		expect(redactDiagnosticLog('--extractor-args youtube:po_token=web.gvs+MnQx;visitor_data=CgtA')).toBe('--extractor-args youtube:po_token=<redacted>;visitor_data=<redacted>')
	})

	it('removes URL-encoded nested signed parameters and client_ip/clientip/suffix secret names (M-197 / IMP-016)', () => {
		expect(redactDiagnosticLog('https://example.com/watch?next=https%3A%2F%2Fcdn.example.com%2Fv%3Fip%3D203.0.113.99%26sig%3DENCODEDSECRET%26lsig%3DXYZ')).toBe('https://example.com/watch?next=<redacted>')
		// The same inside a path, or inside a value that is kept.
		expect(redactDiagnosticLog('https://proxy.example/https%3A%2F%2Fcdn.example.com%2Fv%3Fip%3D203.0.113.99%26sig%3DENCODEDSECRET')).toBe('https://proxy.example/https%3A%2F%2Fcdn.example.com%2Fv%3Fip%3D<redacted>%26sig%3D<redacted>')
		expect(redactDiagnosticLog('https://cdn.example.com/a?client_ip=198.51.100.7&clientip=203.0.113.8&auth_token=T1&session_secret=S1&user_password=P1&my_api_key=K1&stream_signature=SIG1&dl_cookie=C1')).toBe(
			'https://cdn.example.com/a?client_ip=<redacted>&clientip=<redacted>&auth_token=<redacted>&session_secret=<redacted>&user_password=<redacted>&my_api_key=<redacted>&stream_signature=<redacted>&dl_cookie=<redacted>'
		)
	})

	it.each([
		['encoded query starts', '%26ip%3D'.repeat(4096)],
		['encoded long value', `%26sig%3D${'a'.repeat(32_768)}`],
		['suffix query prefixes', `?${'a'.repeat(64)}_token=`.repeat(512)]
	])('stays fast (< 250 ms) on 32 KB adversarial %s (M-197)', (_name, text) => {
		const started = performance.now()
		redactDiagnosticLog(text)
		expect(performance.now() - started).toBeLessThan(250)
	})
})
