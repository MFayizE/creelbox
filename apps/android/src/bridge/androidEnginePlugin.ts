import {Capacitor, registerPlugin, type PluginListenerHandle} from '@capacitor/core'
import type {VideoGoal} from '@shared/schemas.js'
import {withSourceItems} from '@shared/sourceItem.js'
import type {FormatOption, PlaylistEntry, PlaylistProbeResult, SubtitleMap, VideoChapter, VideoProbeResult} from '@shared/types.js'

export interface NativeWarmUpResult {
	ok: boolean
	ytDlpVersion: string
	pythonVersion: string
	overlayActive: boolean
	/** An installed yt-dlp that waits for the app to start again. */
	pendingVersion?: string
	downloadsDir: string
}

export interface NativeDownloadProgressEvent {
	jobId: string
	runId?: string
	status: 'preparing' | 'downloading' | 'saving'
	percent: number
	speedBps?: number
	etaSeconds?: number | null
	downloadedBytes?: number
	totalBytes?: number | null
	title?: string
	thumbnail?: string
}

export interface NativeDownloadResult {
	ok: boolean
	code?: string
	message?: string
	savedUri?: string
	savedPath?: string
	filename?: string
	title?: string
	thumbnail?: string
	mimeType?: string
	fileSize?: number
	muxed?: boolean
	height?: number
	fellBack?: boolean
	subtitlesFailed?: boolean
	subtitleCount?: number
	/** With `code: 'multi_item'`: the link is a post, and these are its items. Read with `parseNativeEntries`. */
	entries?: unknown
	webpageUrl?: string
	playlistTitle?: string
}

export interface NativeDownloadRequest {
	jobId: string
	/** Names this attempt. No two attempts share a name, also not of the same row. */
	runId: string
	url: string
	formatSelector?: string
	audioOnly?: boolean
	subfolder?: string
	treeUri?: string
	title?: string
	maxHeight?: number
	goal?: VideoGoal
	cookieFile?: string
	subtitleLangs?: string
	includeAutoSubs?: boolean
	wifiOnly?: boolean
	itemIndex?: number
	itemId?: string
}

export interface CreelboxEnginePlugin {
	warmUp(): Promise<NativeWarmUpResult>
	/** Asks PyPI and installs nothing. `failedBefore`: this version was installed here once and did not work. */
	checkYtDlp(): Promise<{ok: boolean; available?: boolean; version?: string; failedBefore?: boolean; code?: string; message?: string}>
	/** Installs the newest yt-dlp for the next start of the app. Refused while a download runs. */
	updateYtDlp(): Promise<{ok: boolean; updated?: boolean; version?: string; restartRequired?: boolean; code?: string; message?: string}>
	/** Ends the app and opens it again. Refused while a download runs. */
	restartApp(): Promise<{ok: boolean; message?: string}>
	/** Settles once the user has answered. Granted at once where saving to Downloads needs no permission. */
	requestStoragePermission(): Promise<{granted: boolean; permanentlyDenied?: boolean}>
	requestNotificationPermission(): Promise<{granted: boolean; requested?: boolean}>
	getNetworkInfo(): Promise<{connected: boolean; metered: boolean}>
	getDeviceAbi(): Promise<{abi: string}>
	getTempCacheStats(): Promise<{bytes: number; mb: number}>
	clearTempCache(): Promise<{ok: boolean; message?: string}>
	pruneOrphanStaging?(options: {activeJobIds: string[]}): Promise<{removed: number}>
	/** Whether an imported cookies file is still there. Backups leave it out. */
	hasCookieFile(options: {path: string}): Promise<{exists: boolean}>
	/** Deletes an imported cookies file, and nothing else. `ok` when it is gone, also when it was before. */
	deleteCookieFile(options: {path: string}): Promise<{ok: boolean}>
	chooseFolder(): Promise<{cancelled: boolean; treeUri?: string; displayName?: string; reason?: string}>
	/** Lets the user pick a cookies file, and keeps a copy of it. */
	chooseFile(): Promise<{cancelled: boolean; path?: string; reason?: string}>
	readClipboard(): Promise<{text: string}>
	probe(options: {url: string; playlistMode?: string; jobId?: string; cookieFile?: string}): Promise<{json: string}>
	startDownload(options: NativeDownloadRequest): Promise<NativeDownloadResult>
	/** Stops one run of a download, or without `runId` a link check. `keepPartial` leaves what was downloaded for the next run. */
	cancelJob(options: {jobId: string; runId?: string; keepPartial?: boolean}): Promise<void>
	/** Downloads that still run, and stored results not yet acknowledged. Read with `readNativeDownloads`. */
	getPendingResults(): Promise<{activeRuns: unknown; results: unknown}>
	/** Drops the stored result of a run. */
	ackResult(options: {jobId: string; runId?: string}): Promise<void>
	/** Ends the download service once no download runs. It stays up between downloads until then. */
	stopDownloadService(): Promise<void>
	openDownloadsFolder(options?: {treeUri?: string}): Promise<{opened: boolean}>
	openSavedUri(options: {uri: string; mimeType?: string}): Promise<{opened: boolean; reason?: string}>
	installApkFromUrl(options: {url: string}): Promise<{ok: boolean; needsPermission?: boolean; message?: string}>
	saveDiagnostics(options: {summary?: string}): Promise<{ok: boolean; savedUri?: string; savedPath?: string; message?: string}>
	addListener(eventName: 'downloadProgress', listenerFunc: (event: NativeDownloadProgressEvent) => void): Promise<PluginListenerHandle>
	/** Every download's end, also of one that an earlier page started. Read with `parseFinishedDownload`. */
	addListener(eventName: 'downloadFinished', listenerFunc: (event: unknown) => void): Promise<PluginListenerHandle>
	/** Android would not start the download service, so it may stop downloads in the background. */
	addListener(eventName: 'fgsRefused', listenerFunc: (event: {message: string}) => void): Promise<PluginListenerHandle>
	addListener(eventName: 'fgsTimeout', listenerFunc: (event: {timedOut: boolean}) => void): Promise<PluginListenerHandle>
	addListener(eventName: 'updateProgress', listenerFunc: (event: {percent: number; bytesPerSecond: number; transferred: number; total: number}) => void): Promise<PluginListenerHandle>
}

export const CreelboxEngine = registerPlugin<CreelboxEnginePlugin>('CreelboxEngine')

export function isNativeAndroidEngineAvailable(): boolean {
	return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('CreelboxEngine')
}

export async function readAndroidClipboard(): Promise<string> {
	if (isNativeAndroidEngineAvailable()) {
		try {
			const res = await CreelboxEngine.readClipboard()
			return typeof res?.text === 'string' ? res.text : ''
		} catch {
			// Fall through to web clipboard API
		}
	}
	if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
		return navigator.clipboard.readText()
	}
	return ''
}

function asRecord(value: unknown): Record<string, unknown> | null {
	return typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null
}

function asString(value: unknown, fallback = ''): string {
	return typeof value === 'string' ? value : fallback
}

function asOptionalNumber(value: unknown): number | undefined {
	return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

function parseSubtitles(raw: unknown): SubtitleMap {
	const rec = asRecord(raw)
	if (!rec) return {}
	const out: SubtitleMap = {}
	for (const [lang, list] of Object.entries(rec)) {
		if (!Array.isArray(list)) continue
		const tracks = list
			.map(item => {
				const tr = asRecord(item)
				const ext = tr ? asString(tr.ext) : ''
				if (!ext) return null
				const name = tr && typeof tr.name === 'string' ? tr.name : undefined
				return name ? {ext, name} : {ext}
			})
			.filter((t): t is {ext: string; name?: string} => t !== null)
		if (tracks.length > 0) out[lang] = tracks
	}
	return out
}

function parseFormats(raw: unknown): FormatOption[] {
	if (!Array.isArray(raw)) return []
	const out: FormatOption[] = []
	for (const entry of raw) {
		const f = asRecord(entry)
		if (!f) continue
		const formatId = asString(f.formatId)
		if (!formatId) continue
		const hasVideo = f.hasVideo === true
		const hasAudio = f.hasAudio === true
		const ext = asString(f.ext, 'mp4')
		const resolution = asString(f.quality, formatId)
		const vcodec = asString(f.vcodec, 'none')
		const acodec = asString(f.acodec, 'none')
		out.push({
			formatId,
			label: `${resolution} · ${ext.toUpperCase()}`,
			ext,
			resolution,
			height: asOptionalNumber(f.height),
			width: asOptionalNumber(f.width),
			fps: asOptionalNumber(f.fps),
			videoCodec: vcodec !== 'none' ? vcodec : undefined,
			audioCodec: acodec !== 'none' ? acodec : undefined,
			isVideoOnly: hasVideo && !hasAudio,
			isAudioOnly: !hasVideo && hasAudio,
			filesize: asOptionalNumber(f.filesize),
			tbr: asOptionalNumber(f.tbr),
			abr: asOptionalNumber(f.abr)
		})
	}
	return out
}

function parseChapters(raw: unknown): VideoChapter[] | undefined {
	if (!Array.isArray(raw) || raw.length === 0) return undefined
	const out: VideoChapter[] = []
	for (const entry of raw) {
		const ch = asRecord(entry)
		if (!ch) continue
		const title = asString(ch.title)
		if (!title) continue
		out.push({title, startSeconds: asOptionalNumber(ch.startSeconds) ?? 0, endSeconds: asOptionalNumber(ch.endSeconds) ?? 0})
	}
	return out.length > 0 ? out : undefined
}

/** The engine's list of entries, each item of a post naming which one it is. */
export function parseNativeEntries(raw: unknown, fallbackUrl: string): PlaylistEntry[] {
	if (!Array.isArray(raw)) return []
	const entries = raw
		.map((item, idx): PlaylistEntry | null => {
			const e = asRecord(item)
			if (!e) return null
			return {
				id: asString(e.id, `entry-${idx + 1}`),
				url: asString(e.url, fallbackUrl),
				title: asString(e.title, `Untitled #${idx + 1}`),
				thumbnail: asString(e.thumbnail),
				duration: asOptionalNumber(e.duration),
				playlistIndex: asOptionalNumber(e.playlistIndex) ?? idx + 1,
				videoId: typeof e.videoId === 'string' ? e.videoId : null,
				uploader: typeof e.uploader === 'string' && e.uploader ? e.uploader : undefined
			}
		})
		.filter((e): e is PlaylistEntry => e !== null)
	return withSourceItems(entries)
}

export interface AndroidPlaylistProbeResult extends PlaylistProbeResult {
	truncated?: boolean
	totalCount?: number
}

export type ParsedNativeProbe = {ok: true; data: VideoProbeResult | AndroidPlaylistProbeResult} | {ok: false; code: string; message: string}

export function parseNativeProbeJson(rawJson: string, fallbackUrl: string): ParsedNativeProbe {
	let parsed: unknown
	try {
		parsed = JSON.parse(rawJson)
	} catch {
		return {ok: false, code: 'parse', message: 'Could not parse probe response from yt-dlp.'}
	}
	const obj = asRecord(parsed)
	if (!obj) return {ok: false, code: 'parse', message: 'Invalid probe response.'}
	if (obj.ok !== true) {
		return {ok: false, code: asString(obj.code, 'ytdlp'), message: asString(obj.message, 'Failed to inspect link.')}
	}

	if (obj.kind !== 'video' && obj.kind !== 'playlist') {
		return {ok: false, code: 'parse', message: 'Invalid probe response: missing kind.'}
	}

	const extractor = asString(obj.extractor, 'generic')
	const extractorKey = asString(obj.extractorKey, extractor)
	const webpageUrl = asString(obj.webpageUrl, fallbackUrl)

	if (obj.kind === 'playlist') {
		const entries = parseNativeEntries(obj.entries, webpageUrl)
		const totalCount = asOptionalNumber(obj.totalCount)
		const playlist: AndroidPlaylistProbeResult = {
			kind: 'playlist',
			extractor,
			extractorKey,
			webpageUrl,
			isAudioOnlySource: false,
			isMultiVideo: obj.isMultiVideo === true,
			playlistId: asString(obj.playlistId, 'playlist'),
			playlistTitle: asString(obj.playlistTitle, 'Playlist'),
			entries,
			...(obj.truncated === true ? {truncated: true} : {}),
			...(totalCount !== undefined ? {totalCount} : {})
		}
		return {ok: true, data: playlist}
	}

	const video: VideoProbeResult = {
		kind: 'video',
		extractor,
		extractorKey,
		webpageUrl,
		isAudioOnlySource: obj.isAudioOnlySource === true,
		videoId: typeof obj.videoId === 'string' ? obj.videoId : null,
		title: asString(obj.title, 'Untitled video'),
		thumbnail: asString(obj.thumbnail),
		duration: asOptionalNumber(obj.duration),
		uploader: typeof obj.uploader === 'string' && obj.uploader ? obj.uploader : undefined,
		uploadDate: typeof obj.uploadDate === 'string' && obj.uploadDate ? obj.uploadDate : undefined,
		isLive: obj.isLive === true,
		hasDrm: obj.hasDrm === true,
		formats: parseFormats(obj.formats),
		subtitles: parseSubtitles(obj.subtitles),
		automaticCaptions: parseSubtitles(obj.automaticCaptions),
		chapters: parseChapters(obj.chapters)
	}
	return {ok: true, data: video}
}
