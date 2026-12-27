import {QUEUE_STATUS} from '@shared/schemas.js'
import type {SourceItem} from '@shared/sourceItem.js'
import type {AndroidQueueRow} from '../bridge/queueHolds.js'
import {folderLabel} from '../bridge/savePreferences.js'
import {formatName} from './formatName.js'
import type {AndroidProfileSummary} from './PullScreen.js'

export function createUuid(): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return crypto.randomUUID()
	}
	if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
		const bytes = new Uint8Array(16)
		crypto.getRandomValues(bytes)
		bytes[6] = (bytes[6] & 0x0f) | 0x40
		bytes[8] = (bytes[8] & 0x3f) | 0x80
		const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
		return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
	}
	return `cb-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function buildQueueItemForUrl(
	url: string,
	profile: AndroidProfileSummary,
	outputDir: string,
	override?: {addedAt?: string; tier?: string; audioOnly?: boolean; opt?: 'best' | 'tv'; subtitleLangs?: string[]; title?: string; thumbnail?: string; playlistTitle?: string; playlistIndex?: number; playlistCount?: number; sourceItem?: SourceItem}
): AndroidQueueRow {
	const id = createUuid()
	const isAudio = override?.audioOnly ?? profile.tier === 'audio'
	const tier = override?.tier ?? profile.tier
	const opt = override?.opt ?? profile.opt
	// Interactive chooses for itself, so its files do not belong to the profile.
	const chosen = override?.tier !== undefined
	const subfolder = chosen ? undefined : profile.subfolder
	const normalizedTier = tier === 'best' || tier === '2160' || tier === '1440' || tier === '1080' || tier === '720' || tier === '480' || tier === '360' ? tier : '1080'
	const subLangs = override?.subtitleLangs ?? []
	const subtitles = subLangs.length > 0 ? {request: {kind: 'languages' as const, languages: subLangs, source: 'manual-and-auto' as const}, mode: 'sidecar' as const, format: 'vtt' as const} : undefined

	return {
		id,
		url,
		title: override?.title?.trim() ? override.title.trim() : url.replace(/^https?:\/\/(www\.|m\.)?/, '').slice(0, 60),
		thumbnail: override?.thumbnail ?? '',
		outputDir: folderLabel(outputDir, subfolder),
		subfolder,
		formatLabel: isAudio || chosen ? formatName({audioOnly: isAudio, tier: normalizedTier, opt}) : `${profile.name} · ${profile.codec}`,
		status: QUEUE_STATUS.pending,
		lane: 'normal',
		progressPercent: 0,
		progressDetail: 'Queued…',
		lastStatus: null,
		error: null,
		addedAt: override?.addedAt ?? new Date().toISOString(),
		finishedAt: null,
		playlistGroupId: override?.playlistTitle,
		...(override?.sourceItem ? {sourceItem: override.sourceItem} : {}),
		writeM3u: false,
		retryCount: 0,
		artifacts: [],
		job: {
			kind: 'ranged-format',
			extractor: 'generic',
			extractorKey: 'Generic',
			intent: isAudio ? {kind: 'audio-only', audio: {format: 'best'}} : {kind: 'video-audio', goal: opt === 'tv' ? 'smart-tv' : 'best-picture', tier: normalizedTier, fileType: 'auto', audio: {native: {kind: 'default'}}},
			filenameTemplate: '%(title)s [%(id)s].%(ext)s',
			subtitles,
			sponsorBlock: {mode: 'off'},
			embed: {chapters: false, metadata: false, thumbnail: false, description: false, thumbnailSidecar: false}
		}
	}
}
