import {QUEUE_STATUS, STATUS_KEY} from '@shared/schemas.js'
import {SOURCE_ITEM_MISSING_MESSAGE} from '@shared/sourceItem.js'
import type {QueueItem} from '@shared/types.js'
import {CreelboxEngine, type NativeDownloadProgressEvent, type NativeDownloadResult} from './androidEnginePlugin.js'
import {classifyEngineError} from './errorClassification.js'
import {heldByTimeLimit, type AndroidQueueRow} from './queueHolds.js'

/** How one run of a row ended. */
export interface FinishedDownload extends NativeDownloadResult {
	jobId: string
	runId?: string
	finishedAt: number
}

export interface NativeRun {
	jobId: string
	runId?: string
}

export interface NativeDownloads {
	/** Downloads that still run. */
	activeRuns: NativeRun[]
	/** How others ended, until they are acknowledged. */
	results: FinishedDownload[]
}

const text = (value: unknown): string | undefined => (typeof value === 'string' && value.trim().length > 0 ? value.trim() : undefined)
const count = (value: unknown): number | undefined => (typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : undefined)

const EXTENSION_MIME_TYPES: Record<string, string> = {
	mp4: 'video/mp4',
	m4v: 'video/mp4',
	mov: 'video/quicktime',
	mkv: 'video/x-matroska',
	webm: 'video/webm',
	m4a: 'audio/mp4',
	mp3: 'audio/mpeg',
	opus: 'audio/opus',
	flac: 'audio/flac',
	ogg: 'audio/ogg',
	wav: 'audio/wav',
	aac: 'audio/aac',
	srt: 'application/x-subrip',
	vtt: 'text/vtt'
}

export function inferMimeTypeFromPath(targetPath: string): string {
	const cleaned = targetPath.split('?')[0]?.split('#')[0] ?? targetPath
	const fileName = cleaned.slice(cleaned.lastIndexOf('/') + 1)
	const dot = fileName.lastIndexOf('.')
	if (dot <= 0 || dot === fileName.length - 1) return '*/*'
	const ext = fileName.slice(dot + 1).toLowerCase()
	return EXTENSION_MIME_TYPES[ext] ?? '*/*'
}

export function parseFinishedDownload(raw: unknown): FinishedDownload | null {
	if (typeof raw !== 'object' || raw === null) return null
	const {jobId, runId, ok, finishedAt, code, message, savedUri, savedPath, filename, title, thumbnail, mimeType, fileSize, fellBack, subtitlesFailed, subtitleCount, height, entries, webpageUrl, playlistTitle} = raw as Record<string, unknown>
	const id = text(jobId)
	if (!id || typeof ok !== 'boolean') return null
	return {
		jobId: id,
		runId: text(runId),
		ok,
		finishedAt: count(finishedAt) ?? Date.now(),
		code: text(code),
		message: text(message),
		savedUri: text(savedUri),
		savedPath: text(savedPath),
		filename: text(filename),
		title: text(title),
		thumbnail: text(thumbnail),
		mimeType: text(mimeType),
		fileSize: count(fileSize),
		fellBack: fellBack === true ? true : undefined,
		subtitlesFailed: subtitlesFailed === true ? true : undefined,
		subtitleCount: count(subtitleCount),
		height: count(height),
		entries,
		webpageUrl: text(webpageUrl),
		playlistTitle: text(playlistTitle)
	}
}

function parseRun(raw: unknown): NativeRun | null {
	if (typeof raw !== 'object' || raw === null) return null
	const {jobId, runId} = raw as Record<string, unknown>
	const id = text(jobId)
	return id ? {jobId: id, runId: text(runId)} : null
}

/** What went on while there was no page. Nothing, when the native side cannot say. */
export async function readNativeDownloads(): Promise<NativeDownloads> {
	try {
		const {activeRuns, results} = await CreelboxEngine.getPendingResults()
		return {activeRuns: Array.isArray(activeRuns) ? activeRuns.map(parseRun).filter(run => run !== null) : [], results: Array.isArray(results) ? results.map(parseFinishedDownload).filter(result => result !== null) : []}
	} catch {
		return {activeRuns: [], results: []}
	}
}

/** Tells the native side that the queue has stored this result. */
export async function acknowledgeResult({jobId, runId}: NativeRun): Promise<void> {
	try {
		await CreelboxEngine.ackResult({jobId, runId})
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

let runCount = 0

/** A name for one attempt at a row, also unlike any that an earlier page gave. */
export function newRunId(): string {
	runCount += 1
	return `run-${Date.now().toString(36)}-${runCount}-${Math.random().toString(36).slice(2, 8)}`
}

/** Whether `runId` is another attempt than the row's last, whose name the row keeps in `lastJobId`. */
export function isOtherRun(row: QueueItem, runId: string | undefined): boolean {
	return row.lastJobId !== undefined && runId !== undefined && row.lastJobId !== runId
}

const megabytes = (bytes: number): string => `${(bytes / (1024 * 1024)).toFixed(1)} MB`
export const formatSizeMb = (bytes?: number | null): string => (bytes && bytes > 0 ? megabytes(bytes) : '')

export function rowWithProgress(row: QueueItem, event: NativeDownloadProgressEvent): QueueItem {
	const saving = event.status === 'saving'
	const [done, total] = [formatSizeMb(event.downloadedBytes), formatSizeMb(event.totalBytes)]
	const parts = [`${Math.round(event.percent)}%`, event.speedBps && event.speedBps > 0 ? `${megabytes(event.speedBps)}/s` : '', done && total ? `${done} / ${total}` : done]
	return {
		...row,
		title: text(event.title) ?? row.title,
		thumbnail: text(event.thumbnail) ?? row.thumbnail,
		progressPercent: event.status === 'preparing' ? 0 : event.percent,
		progressDetail: event.status === 'preparing' ? 'Fetching stream…' : saving ? 'Merging & saving to folder…' : parts.filter(Boolean).join(' · '),
		lastStatus: {key: saving ? STATUS_KEY.movingFiles : STATUS_KEY.startingYtdlp}
	}
}

/** The folder of a file in Downloads, as the app names it: Android says "Download/…". */
const downloadsFolderOf = (savedPath: string): string => savedPath.replace(/^Download\//, 'Downloads/').replace(/\/[^/]*$/, '')

function rowWithResult(row: QueueItem, result: FinishedDownload, folder: string): AndroidQueueRow {
	const at = new Date(result.finishedAt).toISOString()
	if (!result.ok) {
		const ended = {...row, progressDetail: null, finishedAt: at}
		if (result.code === 'timeout') return heldByTimeLimit(row)
		if (result.code === 'paused') return {...row, status: QUEUE_STATUS.pausedActive, progressDetail: null}
		if (result.code === 'cancelled') return {...ended, status: QUEUE_STATUS.cancelled}
		if (result.code === 'item_changed') return {...ended, status: QUEUE_STATUS.error, error: {kind: 'unknown', raw: SOURCE_ITEM_MISSING_MESSAGE, sourceItemMissing: true}}
		if (result.code === 'outOfDiskSpace' || result.code === 'low_storage') return {...ended, status: QUEUE_STATUS.error, error: {kind: 'outOfDiskSpace', raw: result.message ?? 'Not enough free space on this phone.'}}
		return {...ended, status: QUEUE_STATUS.error, error: classifyEngineError(result.message ?? 'Download failed')}
	}
	const notices: string[] = []
	if (result.fellBack) notices.push('Saved to Downloads (selected folder was unavailable)')
	if (result.subtitlesFailed) notices.push('Subtitles could not be saved')
	return {
		...row,
		title: text(result.title) ?? row.title,
		thumbnail: text(result.thumbnail) ?? row.thumbnail,
		status: QUEUE_STATUS.done,
		progressPercent: 100,
		progressDetail: notices.length > 0 ? notices.join(' · ') : null,
		lastStatus: {key: STATUS_KEY.complete},
		error: null,
		finishedAt: at,
		// Not where it was asked to be, if that folder could not be written to.
		outputDir: result.fellBack && result.savedPath ? downloadsFolderOf(result.savedPath) : folder,
		artifacts: [{id: `${row.id}-media`, kind: 'media', path: result.savedUri ?? result.savedPath ?? folder, fileName: result.filename ?? `${row.title}.mp4`, sizeBytes: result.fileSize, discoveredAt: at}]
	}
}

/**
 * The row after its last run ended, or null if that changes nothing. A saved
 * file counts even if the user had just paused the row, or resumed it again: it
 * is there, and would be downloaded once more. Any other end only matters to a
 * row that still waits for it.
 */
export function rowAfterResult(row: QueueItem | undefined, result: FinishedDownload, folder: string): AndroidQueueRow | null {
	if (!row || row.status === QUEUE_STATUS.done || row.status === QUEUE_STATUS.cancelled) return null
	if (!result.ok && row.status !== QUEUE_STATUS.running) return null
	return rowWithResult(row, result, folder)
}

/** A row whose download is neither running nor ended: Android stopped the app. */
export function rowAfterAppStop(row: QueueItem): QueueItem {
	return {...row, status: QUEUE_STATUS.pausedActive, progressDetail: 'Paused after app restart'}
}
