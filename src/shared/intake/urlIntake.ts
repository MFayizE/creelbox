// URL intake helpers used before probing. Kept separate from the probe
// orchestrator so URL normalization and mixed-URL detection stay testable.

import {classifyUrlIntent, isMixedUrlIntent} from '@shared/urlIntent.js'

export function isMixedYouTubeUrl(url: string): boolean {
	return isMixedUrlIntent(classifyUrlIntent(url))
}

const YT_CHANNEL_TAB_NAMES = new Set(['videos', 'shorts', 'streams', 'live', 'playlists', 'community', 'about', 'featured', 'channels', 'store', 'releases', 'podcasts'])

export function rewriteYouTubeChannelRoot(url: string): string {
	try {
		const u = new URL(url)
		const host = u.hostname.toLowerCase()
		const isYouTube = host === 'youtube.com' || host.endsWith('.youtube.com')
		if (!isYouTube) return url
		const segments = u.pathname.split('/').filter(Boolean)
		if (segments.length === 0) return url
		const isChannelRoot = (segments[0].startsWith('@') && segments.length === 1) || ((segments[0] === 'channel' || segments[0] === 'c' || segments[0] === 'user') && segments.length === 2)
		if (!isChannelRoot) return url
		const lastSegment = segments[segments.length - 1].toLowerCase()
		if (YT_CHANNEL_TAB_NAMES.has(lastSegment)) return url
		u.pathname = `${u.pathname.replace(/\/$/, '')}/videos`
		return u.toString()
	} catch {
		return url
	}
}

// Inverse of rewriteYouTubeChannelRoot for the single fallback when a channel
// has no Videos tab (e.g. Shorts-only channels, M-055 / OD-018 default a).
export function stripYouTubeVideosTab(url: string): string | null {
	try {
		const u = new URL(url)
		const host = u.hostname.toLowerCase()
		if (host !== 'youtube.com' && !host.endsWith('.youtube.com')) return null
		const segments = u.pathname.split('/').filter(Boolean)
		if (segments.length === 0 || segments[segments.length - 1].toLowerCase() !== 'videos') return null
		const isChannelVideos = (segments[0].startsWith('@') && segments.length === 2) || ((segments[0] === 'channel' || segments[0] === 'c' || segments[0] === 'user') && segments.length === 3)
		if (!isChannelVideos) return null
		u.pathname = `/${segments.slice(0, -1).join('/')}`
		return u.toString()
	} catch {
		return null
	}
}
