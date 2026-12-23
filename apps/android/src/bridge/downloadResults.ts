import {QUEUE_STATUS, STATUS_KEY} from '@shared/schemas.js'
import {SOURCE_ITEM_MISSING_MESSAGE} from '@shared/sourceItem.js'
import type {QueueItem} from '@shared/types.js'
import {CreelboxEngine, type NativeDownloadResult} from './androidEnginePlugin.js'
import {classifyEngineError} from './errorClassification.js'

export const PAUSED_BY_TIME_LIMIT = 'Paused after 6-hour background limit'

/** A result the native side kept because the page that asked for the download was gone. */
export interface FinishedDownload extends NativeDownloadResult {
	jobId: string
	finishedAt: number
}

export interface NativeDownloads {
	/** Downloads that still run. */
	activeJobIds: string[]
	/** How others ended, until they are acknowledged. */
	results: FinishedDownload[]
}

const text = (value: unknown): string | undefined => (typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined)
const count = (value: unknown): number | undefined => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined)

export function parseFinishedDownload(raw: unknown): FinishedDownload | null {
	if (typeof raw !== 'object' || raw === null) return null
	const {jobId, ok, finishedAt, code, message, savedUri, savedPath, filename, title, thumbnail, fileSize, entries, webpageUrl, playlistTitle} = raw as Record<string, unknown>
	const id = text(jobId)
	if (!id || typeof ok !== 'boolean') return null
	return {
		jobId: id,
		ok,
		finishedAt: count(finishedAt) ?? Date.now(),
		code: text(code),
		message: text(message),
		savedUri: text(savedUri),
		savedPath: text(savedPath),
		filename: text(filename),
		title: text(title),
		thumbnail: text(thumbnail),
		fileSize: count(fileSize),
		entries,
		webpageUrl: text(webpageUrl),
		playlistTitle: text(playlistTitle)
	}
}

/** What went on while there was no page. Nothing, when the native side cannot say. */
export async function readNativeDownloads(): Promise<NativeDownloads> {
	try {
		const {activeJobIds, results} = await CreelboxEngine.getPendingResults()
		return {activeJobIds: Array.isArray(activeJobIds) ? activeJobIds.filter((id): id is string => typeof id === 'string') : [], results: Array.isArray(results) ? results.map(parseFinishedDownload).filter(result => result !== null) : []}
	} catch {
		return {activeJobIds: [], results: []}
	}
}

/** Tells the native side that the queue has stored this result. */
export async function acknowledgeResult(jobId: string): Promise<void> {
	try {
		await CreelboxEngine.ackResult({jobId})
	} catch {
		// Kept for the next start, where a finished row ignores it.
	}
}

/** Lets the download service go: the queue has nothing more to start. */
export async function releaseDownloadService(): Promise<void> {
	try {
		await CreelboxEngine.stopDownloadService()
	} catch {
		// It also goes when the app is closed.
	}
}

export function rowWithResult(row: QueueItem, result: NativeDownloadResult, folder: string, finishedAt = Date.now()): QueueItem {
	const at = new Date(finishedAt).toISOString()
	if (!result.ok) {
		const ended = {...row, progressDetail: null, finishedAt: at}
		if (result.code === 'timeout') return {...row, status: QUEUE_STATUS.pausedActive, progressDetail: PAUSED_BY_TIME_LIMIT}
		if (result.code === 'cancelled') return {...ended, status: QUEUE_STATUS.cancelled}
		if (result.code === 'item_changed') return {...ended, status: QUEUE_STATUS.error, error: {kind: 'unknown', raw: SOURCE_ITEM_MISSING_MESSAGE, sourceItemMissing: true}}
		return {...ended, status: QUEUE_STATUS.error, error: classifyEngineError(result.message ?? 'Download failed')}
	}
	return {
		...row,
		title: text(result.title) ?? row.title,
		thumbnail: text(result.thumbnail) ?? row.thumbnail,
		status: QUEUE_STATUS.done,
		progressPercent: 100,
		progressDetail: null,
		lastStatus: {key: STATUS_KEY.complete},
		error: null,
		finishedAt: at,
		outputDir: folder,
		artifacts: [{id: `${row.id}-media`, kind: 'media', path: result.savedUri ?? result.savedPath ?? folder, fileName: result.filename ?? `${row.title}.mp4`, sizeBytes: result.fileSize, discoveredAt: at}]
	}
}

/**
 * The row after a result that no page was there to take, or null if it does not
 * apply. A saved file counts even if the user had just paused the row: it is
 * there, and would be downloaded again. Any other end only matters to a row
 * that still waits for it.
 */
export function rowAfterMissedResult(row: QueueItem | undefined, result: FinishedDownload, folder: string): QueueItem | null {
	if (!row || row.status === QUEUE_STATUS.done || row.status === QUEUE_STATUS.cancelled) return null
	if (!result.ok && row.status !== QUEUE_STATUS.running) return null
	return rowWithResult(row, result, folder, result.finishedAt)
}

/** A row whose download is neither running nor ended: Android stopped the app. */
export function rowAfterAppStop(row: QueueItem): QueueItem {
	return {...row, status: QUEUE_STATUS.pausedActive, progressDetail: 'Paused after app restart'}
}
