import {allDownloadProfiles, resolveChosenDownloadProfile} from '@shared/downloadProfiles.js'
import type {DownloadProfile, PlaylistEntry, PlaylistSelection, PlaylistVideoTier} from '@shared/types.js'
import type {WizardReviewState} from './wizardReviewState.js'
import {resolveAssignedProfile} from './playlistProfileAssignments.js'

const DEFAULT_ESTIMATED_DURATION_SECONDS = 210
const SUBTITLE_BYTES_PER_ITEM = 40 * 1024

// Approximate combined audio+video bytes per second for each resolution ceiling.
const VIDEO_BYTES_PER_SEC: Record<PlaylistVideoTier, number> = {best: 440_000, '2160': 400_000, '1440': 275_000, '1080': 172_000, '720': 100_000, '480': 62_000, '360': 38_000, '240': 24_000, '144': 14_000}

function durationSecondsFor(entry: PlaylistEntry): number {
	return entry.duration !== undefined && Number.isFinite(entry.duration) && entry.duration > 0 ? entry.duration : DEFAULT_ESTIMATED_DURATION_SECONDS
}

function estimateBytesForSelection(entry: PlaylistEntry, selection: PlaylistSelection): number {
	const seconds = durationSecondsFor(entry)
	if (selection.kind === 'subtitles') return SUBTITLE_BYTES_PER_ITEM
	if (selection.kind === 'audio') {
		const kbps = selection.format === 'best' ? 160 : (selection.bitrateKbps ?? 192)
		return Math.round((kbps / 8) * 1000 * seconds)
	}
	const baseBps = VIDEO_BYTES_PER_SEC[selection.tier]
	const codecMultiplier = selection.codec === 'mp4' ? 1.15 : 1
	return Math.round(baseBps * codecMultiplier * seconds)
}

function estimateBytesForProfile(entry: PlaylistEntry, profile: DownloadProfile): number {
	const seconds = durationSecondsFor(entry)
	if (profile.media.kind === 'subtitles-only') return SUBTITLE_BYTES_PER_ITEM
	if (profile.media.kind === 'audio-only') {
		const format = profile.media.audio.format
		if (format === 'wav') return Math.round(176_400 * seconds)
		const kbps = format === 'best' ? 160 : (profile.media.audio.bitrateKbps ?? 192)
		return Math.round((kbps / 8) * 1000 * seconds)
	}
	const baseBps = VIDEO_BYTES_PER_SEC[profile.media.tier] ?? VIDEO_BYTES_PER_SEC.best
	const multiplier = profile.media.goal === 'smart-tv' ? 1.15 : 1
	return Math.round(baseBps * multiplier * seconds)
}

/**
 * Computes an approximate total download size in bytes for the currently selected
 * playlist or bulk items. Returns `null` when zero items are selected, and until
 * what to download has been chosen: no choice is not a download of zero bytes.
 */
export function estimateBatchSizeBytes(state: Pick<WizardReviewState, 'playlistItems' | 'selectedPlaylistItemIds' | 'removedPlaylistItemIds' | 'playlistSelection' | 'multiProfileMode' | 'playlistProfileAssignments' | 'settings' | 'reviewPinnedProfile'>): number | null {
	const selectedIds = new Set(state.selectedPlaylistItemIds)
	const removedIds = new Set(state.removedPlaylistItemIds)
	const selectedEntries = state.playlistItems.filter(entry => selectedIds.has(entry.id) && !removedIds.has(entry.id))
	if (selectedEntries.length === 0) return null

	if (state.multiProfileMode) {
		const prefs = state.settings?.profiles
		const profiles = allDownloadProfiles(prefs)
		const baseline = state.reviewPinnedProfile ? resolveChosenDownloadProfile(state.reviewPinnedProfile.ref, prefs).profile : resolveChosenDownloadProfile(prefs?.active ?? {kind: 'builtin', id: 'balanced'}, prefs).profile
		return selectedEntries.reduce((sum, entry) => sum + estimateBytesForProfile(entry, resolveAssignedProfile(entry.id, state.playlistProfileAssignments, profiles, baseline)), 0)
	}

	const {playlistSelection} = state
	if (playlistSelection === null) return null
	return selectedEntries.reduce((sum, entry) => sum + estimateBytesForSelection(entry, playlistSelection), 0)
}
