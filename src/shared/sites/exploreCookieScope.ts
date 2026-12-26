// Which Explore cookies a run on one URL may use, and when the Explore session
// counts as signed in for it. Pure: the session adapter applies it to the
// partition's cookies, and the jar writer applies it again to what it writes.

import {hostMatches} from './hostRules.js'
import {siteById, siteForUrl} from './index.js'
import type {ExploreCookie, HostRule, SiteId} from './types.js'

// `site`: a site with an Explore capability (YouTube): its own cookie domains,
// and its own sign-in rule. `web`: any other site, by the URL's host: only
// cookies belonging to that site and its sister domains (never another site's).
export type ExploreCookieScope = {kind: 'site'; siteId: SiteId} | {kind: 'web'; host: string}

const WEB_PROTOCOLS = new Set(['http:', 'https:'])

// Every site with an Explore capability is one entry here.
const EXPLORE_SITE_IDS: readonly SiteId[] = ['youtube']
const ACCOUNT_COOKIE_HOSTS: readonly HostRule[] = EXPLORE_SITE_IDS.flatMap(id => siteById(id).explore?.accountCookieHosts ?? [])

// Sites that operate under multiple domains where a link on one needs the sign-in of another.
// Keep aligned with Android's SiteCookies.kt (plus instagr.am/instagram.com).
const SAME_SITE_DOMAINS: readonly (readonly string[])[] = [
	['youtube.com', 'youtu.be', 'youtube-nocookie.com'],
	['x.com', 'twitter.com'],
	['instagram.com', 'instagr.am'],
	['facebook.com', 'fb.com', 'fb.watch'],
	['reddit.com', 'redd.it'],
	['bilibili.com', 'b23.tv']
]

const ADDRESS_PATTERN = /^[\d.]+$|^\[/
const LEADING_SUBDOMAIN_PATTERN = /^(?:www|m|mobile)\.(?=.+\.)/

function hostWithin(host: string, domain: string): boolean {
	return host === domain || host.endsWith(`.${domain}`)
}

/** The host, its bare domain (without www/m/mobile), and any sister domains. */
function namesOf(rawHost: string): string[] {
	const host = rawHost.toLowerCase().replace(/\.$/, '')
	if (ADDRESS_PATTERN.test(host) || !host.includes('.')) return [host]
	const bare = host.replace(LEADING_SUBDOMAIN_PATTERN, '')
	const family = SAME_SITE_DOMAINS.find(names => names.some(name => hostWithin(host, name))) ?? []
	return [...new Set([host, bare, ...family])]
}

// The scope for a URL; null for anything that is not a web page.
export function exploreCookieScopeFor(raw: string): ExploreCookieScope | null {
	let url: URL
	try {
		url = new URL(raw)
	} catch {
		return null
	}
	if (!WEB_PROTOCOLS.has(url.protocol) || url.hostname === '') return null
	const site = siteForUrl(url.href)
	if (site.explore) return {kind: 'site', siteId: site.id}
	return {kind: 'web', host: url.hostname.toLowerCase().replace(/\.$/, '')}
}

function cookieHost(cookie: ExploreCookie): string {
	return cookie.domain.replace(/^\./, '').toLowerCase()
}

export function inExploreCookieScope(cookie: ExploreCookie, scope: ExploreCookieScope): boolean {
	const host = cookieHost(cookie)
	if (scope.kind === 'web') {
		if (hostMatches(host, ACCOUNT_COOKIE_HOSTS)) return false
		return namesOf(scope.host).some(name => hostWithin(host, name) || (!cookie.hostOnly && name.endsWith(`.${host}`)))
	}
	const domains = siteById(scope.siteId).explore?.cookieDomains ?? []
	return domains.some(domain => hostWithin(host, domain))
}

// Whether a cookie would be sent to the host (RFC 6265 domain matching).
function sentTo(cookie: ExploreCookie, host: string): boolean {
	const domain = cookieHost(cookie)
	return cookie.hostOnly ? host === domain : hostWithin(host, domain)
}

// A presence check, never a validity one. On another site Explore cannot tell
// a sign-in cookie from any other, so any cookie the site (or a sister domain)
// would be sent counts.
export function exploreScopeSignedIn(cookies: readonly ExploreCookie[], scope: ExploreCookieScope): boolean {
	const inScope = cookies.filter(cookie => inExploreCookieScope(cookie, scope))
	if (scope.kind === 'web') {
		const names = namesOf(scope.host)
		return inScope.some(cookie => names.some(name => sentTo(cookie, name)))
	}
	return siteById(scope.siteId).explore?.isSignedIn(inScope) ?? false
}
