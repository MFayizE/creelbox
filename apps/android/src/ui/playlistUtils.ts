import {classifyUrlIntent, isMixedUrlIntent} from '@shared/urlIntent.js'
import type {AndroidPlaylistProbeResult} from '../bridge/androidEnginePlugin.js'

function matchesHost(host: string, domain: string): boolean {
	return host === domain || host.endsWith(`.${domain}`)
}

function isOtherSiteCollectionUrl(rawUrl: string): boolean {
	try {
		const u = new URL(rawUrl.trim())
		const host = u.hostname.toLowerCase()
		const path = u.pathname.toLowerCase()
		if (matchesHost(host, 'soundcloud.com') && path.includes('/sets/')) return true
		if (matchesHost(host, 'vimeo.com') && (path.startsWith('/album/') || path.startsWith('/showcase/'))) return true
		if (matchesHost(host, 'bandcamp.com') && path.startsWith('/album/')) return true
		if (matchesHost(host, 'twitch.tv') && path.startsWith('/collections/')) return true
		if (matchesHost(host, 'bilibili.com') && path.includes('/lists/')) return true
		return false
	} catch {
		return false
	}
}

export function isPurePlaylistUrl(rawUrl: string): boolean {
	const intent = classifyUrlIntent(rawUrl.trim())
	if (intent.kind === 'obvious-collection') return true
	if (intent.kind !== 'unknown') return false
	return isOtherSiteCollectionUrl(rawUrl)
}

export function isMixedVideoAndPlaylistUrl(rawUrl: string): boolean {
	return isMixedUrlIntent(classifyUrlIntent(rawUrl.trim()))
}

export function isLikelyPlaylistUrl(rawUrl: string): boolean {
	return isPurePlaylistUrl(rawUrl) || isMixedVideoAndPlaylistUrl(rawUrl)
}

export function stripPlaylistParam(rawUrl: string): string {
	try {
		const u = new URL(rawUrl.trim())
		u.searchParams.delete('list')
		u.searchParams.delete('index')
		u.searchParams.delete('start_radio')
		return u.toString()
	} catch {
		return rawUrl
	}
}

export function remainingUrlText(currentText: string, consumedUrls: readonly string[]): string {
	const consumed = new Set(consumedUrls.map(u => u.trim()).filter(Boolean))
	if (consumed.size === 0) return currentText
	return currentText
		.split(/\r?\n/)
		.map(line =>
			line
				.split(/\s+/)
				.filter(word => word.length > 0 && !consumed.has(word))
				.join(' ')
		)
		.filter(line => line.length > 0)
		.join('\n')
}

export function formatDuration(seconds?: number | null): string {
	if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return ''
	const total = Math.round(seconds)
	const h = Math.floor(total / 3600)
	const m = Math.floor((total % 3600) / 60)
	const s = total % 60
	if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
	return `${m}:${String(s).padStart(2, '0')}`
}

export function formatPlaylistTruncationNotice(count: number, totalCount?: number): string {
	if (typeof totalCount === 'number' && Number.isFinite(totalCount) && totalCount > count) {
		return `Showing first ${count} of ${totalCount} videos`
	}
	return `Showing first ${count} videos (playlist was cut at ${count})`
}

/** Null if the whole playlist was read. */
export function truncationNotice(playlist: AndroidPlaylistProbeResult): string | null {
	return playlist.truncated === true ? formatPlaylistTruncationNotice(playlist.entries.length, playlist.totalCount) : null
}
