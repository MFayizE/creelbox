export interface ProxyAddress {
	url: URL
	/** The scheme as Chromium's proxy rules spell it. */
	chromiumScheme: string
	/** Decoded, for answering a proxy authentication challenge. */
	credentials: {username: string; password: string} | null
}

// socks5h is yt-dlp's spelling for "resolve hostnames on the proxy". Chromium
// has no such scheme and always resolves through a SOCKS5 proxy anyway.
const CHROMIUM_SCHEME: Readonly<Record<string, string>> = {'http:': 'http', 'https:': 'https', 'socks4:': 'socks4', 'socks5:': 'socks5', 'socks5h:': 'socks5'}

// Same rule yt-dlp applies (utils/networking.py clean_proxies): a value with no
// scheme is an HTTP proxy.
const HAS_SCHEME = /^[a-z][a-z\d+.-]*:\/\//i

/** Reads a typed proxy address, or gives null for one that neither yt-dlp nor Chromium could use. */
export function readProxyAddress(value: string): ProxyAddress | null {
	let url: URL
	try {
		url = new URL(HAS_SCHEME.test(value) ? value : `http://${value}`)
	} catch {
		return null
	}
	const chromiumScheme = CHROMIUM_SCHEME[url.protocol]
	if (!chromiumScheme || !url.hostname) return null

	// URL keeps a stray `%` in userinfo as-is, which decodeURIComponent rejects.
	try {
		return {url, chromiumScheme, credentials: url.username ? {username: decodeURIComponent(url.username), password: decodeURIComponent(url.password)} : null}
	} catch {
		return null
	}
}
