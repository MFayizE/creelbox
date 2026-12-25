import {DEFAULT_PLAYLIST_PROBE_LIMIT, NETWORK_PACING_PRESET_VALUES, type NetworkPacingArgs} from './constants.js'
import {PLAYLIST_PROBE_LIMIT_MAX, PLAYLIST_PROBE_LIMIT_MIN} from './schemas.js'
import type {CommonSettings} from './types.js'

function finitePositive(value: number | undefined): number | undefined {
	return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

export function resolvePlaylistProbeLimit(settings: Pick<CommonSettings, 'playlistProbeLimit'> | null | undefined): number {
	const value = finitePositive(settings?.playlistProbeLimit)
	if (value === undefined) return DEFAULT_PLAYLIST_PROBE_LIMIT
	return Math.min(PLAYLIST_PROBE_LIMIT_MAX, Math.max(PLAYLIST_PROBE_LIMIT_MIN, Math.trunc(value)))
}

// Fields the user left empty wait as long as Balanced. The longest pause is the
// one yt-dlp really gets: never below the shortest, and none without a shortest.
function customSleeps(settings: CommonSettings | null | undefined): NetworkPacingArgs {
	const {balanced} = NETWORK_PACING_PRESET_VALUES
	const sleepInterval = finitePositive(settings?.pacingSleepInterval) ?? balanced.sleepInterval ?? 0
	const longest = finitePositive(settings?.pacingMaxSleepInterval) ?? balanced.maxSleepInterval ?? 0
	return {sleepRequests: finitePositive(settings?.pacingSleepRequests) ?? balanced.sleepRequests, sleepInterval, maxSleepInterval: sleepInterval > 0 ? Math.max(longest, sleepInterval) : 0, sleepSubtitles: finitePositive(settings?.pacingSleepSubtitles) ?? balanced.sleepSubtitles}
}

// The waits yt-dlp gets, and the ones the settings screen names.
export function resolveNetworkPacing(settings: CommonSettings | null | undefined): NetworkPacingArgs {
	const preset = settings?.networkPacingPreset ?? 'balanced'
	const sleeps = preset === 'custom' ? customSleeps(settings) : NETWORK_PACING_PRESET_VALUES[preset]
	return {...sleeps, concurrentFragments: finitePositive(settings?.downloadConnections)}
}
