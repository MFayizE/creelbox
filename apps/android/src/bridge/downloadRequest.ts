import {requestedSubtitles, requestFetchesAuto} from '@shared/subtitleTracks.js'
import type {AppSettings, QueueItem} from '@shared/types.js'
import type {NativeDownloadRequest} from './androidEnginePlugin.js'

function maxHeightOf(job: QueueItem['job']): number | undefined {
	if (job.kind !== 'ranged-format' || job.intent.kind === 'audio-only' || job.intent.tier === 'best') return undefined
	const height = Number(job.intent.tier)
	return Number.isFinite(height) && height > 0 ? height : undefined
}

export function cookieFileOf(settings: AppSettings | null): string | undefined {
	return settings?.common.cookiesMode === 'file' && settings.common.cookiesPath ? settings.common.cookiesPath : undefined
}

/** What the engine is asked to do for a row, in the run `runId`. */
export function downloadRequest(row: QueueItem, {runId, treeUri, cookieFile}: {runId: string; treeUri: string | undefined; cookieFile: string | undefined}): NativeDownloadRequest {
	const {job} = row
	const subtitles = job.kind === 'unresolved' ? undefined : job.subtitles
	const languages = subtitles ? requestedSubtitles(subtitles.request) : []
	return {
		jobId: row.id,
		runId,
		url: row.url,
		formatSelector: job.kind === 'single-format' ? job.formatId : job.kind === 'audio-convert' ? (job.formatId ?? '') : job.kind === 'ranged-format' ? (job.formatSelector ?? '') : '',
		audioOnly: job.kind === 'audio-convert' || (job.kind === 'ranged-format' && job.intent.kind === 'audio-only'),
		subfolder: '',
		treeUri,
		title: row.title,
		maxHeight: maxHeightOf(job),
		goal: job.kind === 'ranged-format' && job.intent.kind !== 'audio-only' ? job.intent.goal : undefined,
		cookieFile,
		subtitleLangs: languages.length > 0 ? languages.join(',') : undefined,
		includeAutoSubs: subtitles ? requestFetchesAuto(subtitles.request) : false,
		...(row.sourceItem ? {itemIndex: row.sourceItem.index, itemId: row.sourceItem.id} : {})
	}
}
