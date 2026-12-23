import {singleWebLink} from './clipboardLinks.js'

// An `creelbox://` link is an untrusted caller: any web page or app can open one.
// The one form it may take is `creelbox://open?url=<percent-encoded http(s) link>`,
// and all it can do is put that link in the URL field (see LinkInbox).
const CREELBOX_LINK_SCHEME = 'creelbox'
const OPEN_ACTION = 'open'
// Far longer than any link a person clicks, short enough to keep a page from
// handing main a megabyte to parse.
const MAX_LINK_LENGTH = 8192

export type CreelboxLinkRejection = 'tooLong' | 'notAUrl' | 'wrongScheme' | 'wrongAction' | 'extraParts' | 'wrongParams' | 'notAWebLink'

export type CreelboxLinkParse = {ok: true; url: string} | {ok: false; reason: CreelboxLinkRejection}

function reject(reason: CreelboxLinkRejection): CreelboxLinkParse {
	return {ok: false, reason}
}

export function buildCreelboxLink(url: string): string {
	return `${CREELBOX_LINK_SCHEME}://${OPEN_ACTION}?url=${encodeURIComponent(url)}`
}

/**
 * A web link from outside Creelbox: one http(s) URL without a login or hidden
 * characters, both of which can make a link look like another. Null for anything else.
 * @public apps/android uses it, which knip does not scan.
 */
export function handedOverLink(text: string): string | null {
	if (text.length > MAX_LINK_LENGTH || /\p{Cc}/u.test(text)) return null
	const url = singleWebLink(text)
	if (url === null) return null
	const {username, password} = new URL(url)
	return username || password ? null : url
}

export function parseCreelboxLink(raw: string): CreelboxLinkParse {
	if (raw.length > MAX_LINK_LENGTH) return reject('tooLong')
	let link: URL
	try {
		link = new URL(raw)
	} catch {
		return reject('notAUrl')
	}
	if (link.protocol !== `${CREELBOX_LINK_SCHEME}:`) return reject('wrongScheme')
	// A custom scheme's host is opaque, so URL keeps its case; shells and
	// browsers may add a trailing slash.
	if (link.hostname.toLowerCase() !== OPEN_ACTION || (link.pathname !== '' && link.pathname !== '/')) return reject('wrongAction')
	if (link.username || link.password || link.port || link.hash) return reject('extraParts')
	const params = [...link.searchParams]
	if (params.length !== 1 || params[0]?.[0] !== 'url') return reject('wrongParams')
	const url = handedOverLink(params[0][1])
	return url === null ? reject('notAWebLink') : {ok: true, url}
}

// Windows and Linux pass the link as a command-line argument; Chromium may
// move its own switches around it, so it is found by its scheme.
export function creelboxLinkArgs(argv: readonly string[]): string[] {
	const prefix = `${CREELBOX_LINK_SCHEME}:`
	return argv.filter(arg => arg.slice(0, prefix.length).toLowerCase() === prefix)
}
