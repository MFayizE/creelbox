import {requestedSubtitles, requestFetchesAuto} from '@shared/subtitleTracks.js'
import type {AppSettings, QueueItem} from '@shared/types.js'
import {CreelboxEngine, isNativeAndroidEngineAvailable, type NativeDownloadRequest} from './androidEnginePlugin.js'
import type {AndroidQueueRow} from './queueHolds.js'
import {isWifiOnlyEnabled} from './savePreferences.js'

function maxHeightOf(job: QueueItem['job']): number | undefined {
	if (job.kind !== 'ranged-format' || job.intent.kind === 'audio-only' || job.intent.tier === 'best') return undefined
	const height = Number(job.intent.tier)
	return Number.isFinite(height) && height > 0 ? height : undefined
}

export function cookieFileOf(settings: AppSettings | null): string | undefined {
	return settings?.common.cookiesMode === 'file' && settings.common.cookiesPath ? settings.common.cookiesPath : undefined
}

/** Whether the settings name a cookies file that is not on this phone, as after they came from a backup. */
export async function cookieFileIsGone({cookiesMode, cookiesPath}: AppSettings['common']): Promise<boolean> {
	if (cookiesMode !== 'file' || !cookiesPath) return false
	try {
		return !(await CreelboxEngine.hasCookieFile({path: cookiesPath})).exists
	} catch {
		return false
	}
}

/** Deletes an imported cookies file from the phone. False when it may still be there. */
export async function deleteCookieFile(path: string): Promise<boolean> {
	// A browser has no copy of it.
	if (!isNativeAndroidEngineAvailable()) return true
	try {
		return (await CreelboxEngine.deleteCookieFile({path})).ok
	} catch {
		return false
	}
}

/** What the engine is asked to do for a row, in the run `runId`. */
export function downloadRequest(row: AndroidQueueRow, {runId, treeUri, cookieFile}: {runId: string; treeUri: string | undefined; cookieFile: string | undefined}): NativeDownloadRequest {
	const {job} = row
	const subtitles = job.kind === 'unresolved' ? undefined : job.subtitles
	const languages = subtitles ? requestedSubtitles(subtitles.request) : []
	return {
		jobId: row.id,
		runId,
		url: row.url,
		formatSelector: job.kind === 'single-format' ? job.formatId : job.kind === 'audio-convert' ? (job.formatId ?? '') : job.kind === 'ranged-format' ? (job.formatSelector ?? '') : '',
		audioOnly: job.kind === 'audio-convert' || (job.kind === 'ranged-format' && job.intent.kind === 'audio-only'),
		subfolder: row.subfolder ?? '',
		treeUri,
		title: row.title,
		maxHeight: maxHeightOf(job),
		goal: job.kind === 'ranged-format' && job.intent.kind !== 'audio-only' ? job.intent.goal : undefined,
		cookieFile,
		subtitleLangs: languages.length > 0 ? languages.join(',') : undefined,
		includeAutoSubs: subtitles ? requestFetchesAuto(subtitles.request) : false,
		wifiOnly: isWifiOnlyEnabled(),
		...(row.sourceItem ? {itemIndex: row.sourceItem.index, itemId: row.sourceItem.id} : {})
	}
}
