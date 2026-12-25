import {parseProgressLine, parseRequestedFormatsLine, type YtDlpDownloadProgress, type YtDlpRequestedFormat} from './progress.js'
import type {YtDlpOutputEventKind, YtDlpPostprocessPhase} from './schemas.js'

export type {YtDlpPostprocessPhase}

export type YtDlpOutputEvent =
	| {kind: Extract<YtDlpOutputEventKind, 'destination'>; path: string}
	| {kind: Extract<YtDlpOutputEventKind, 'merge'>; path?: string}
	| {kind: Extract<YtDlpOutputEventKind, 'already-downloaded'>; path: string}
	| {kind: Extract<YtDlpOutputEventKind, 'move'>; from: string; to: string}
	| {kind: Extract<YtDlpOutputEventKind, 'artifact'>; path: string}
	| {kind: Extract<YtDlpOutputEventKind, 'sleep'>; seconds: number}
	| {kind: Extract<YtDlpOutputEventKind, 'sponsorblock-fetch'>}
	| {kind: Extract<YtDlpOutputEventKind, 'sponsorblock-retry'>; attempt: number; total: number}
	| {kind: Extract<YtDlpOutputEventKind, 'transfer-retry'>; attempt: number; total: number}
	| {kind: Extract<YtDlpOutputEventKind, 'postprocess'>; phase: YtDlpPostprocessPhase; path?: string}
	// Only from argv that asks for them (`YT_DLP_REQUESTED_FORMATS_TEMPLATE`,
	// `YT_DLP_PROGRESS_TEMPLATE`); the bridge's download workflows do.
	| {kind: Extract<YtDlpOutputEventKind, 'requested-formats'>; formats: YtDlpRequestedFormat[]}
	| {kind: Extract<YtDlpOutputEventKind, 'download-progress'>; progress: YtDlpDownloadProgress}
	// The fallback for every other line, ffmpeg's status lines included.
	| {kind: Extract<YtDlpOutputEventKind, 'progress'>; raw: string}

const DOWNLOAD_DEST_PREFIX = '[download] Destination:'
const MERGER_PREFIX = '[Merger] Merging formats into '
const DOWNLOAD_PREFIX = '[download]'
const ALREADY_DOWNLOADED_SUFFIX = ' has already been downloaded'
const MOVE_PREFIX = '[MoveFiles] Moving file "'
const SPONSORBLOCK_FETCH = '[SponsorBlock] Fetching SponsorBlock segments'
const SPONSORBLOCK_RETRY_MARKER = 'Unable to communicate with SponsorBlock API:'
const GOT_ERROR_MARKER = 'Got error:'
const RETRYING_MARKER = 'Retrying ('

function parseRetryingPair(line: string): {attempt: number; total: number} | null {
	const idx = line.lastIndexOf(RETRYING_MARKER)
	if (idx < 0) return null
	const close = line.indexOf(')', idx + RETRYING_MARKER.length)
	if (close < 0) return null
	const inner = line.slice(idx + RETRYING_MARKER.length, close)
	const slash = inner.indexOf('/')
	if (slash <= 0 || slash >= inner.length - 1) return null
	const left = inner.slice(0, slash)
	const right = inner.slice(slash + 1)
	if (!/^\d+$/.test(left) || !/^\d+$/.test(right)) return null
	return {attempt: Number(left), total: Number(right)}
}

export function parseYtDlpOutputLine(line: string): YtDlpOutputEvent | null {
	const clean = line.trim()
	if (!clean) return null

	const progress = parseProgressLine(clean)
	if (progress) return {kind: 'download-progress', progress}

	const formats = parseRequestedFormatsLine(clean)
	if (formats) return {kind: 'requested-formats', formats}

	if (clean.startsWith(DOWNLOAD_DEST_PREFIX)) {
		const path = clean.slice(DOWNLOAD_DEST_PREFIX.length).trimStart()
		if (path) return {kind: 'destination', path}
	}

	if (clean.startsWith(MERGER_PREFIX)) {
		const rest = clean.slice(MERGER_PREFIX.length)
		if (rest.startsWith('"')) {
			const endQuote = rest.indexOf('"', 1)
			if (endQuote > 1) return {kind: 'merge', path: rest.slice(1, endQuote)}
		} else if (rest.length > 0) {
			return {kind: 'merge', path: rest}
		}
	}

	if (clean.startsWith(DOWNLOAD_PREFIX) && clean.endsWith(ALREADY_DOWNLOADED_SUFFIX)) {
		const path = clean.slice(DOWNLOAD_PREFIX.length, -ALREADY_DOWNLOADED_SUFFIX.length).trim()
		if (path) return {kind: 'already-downloaded', path}
	}

	if (clean.startsWith(MOVE_PREFIX) && clean.endsWith('"')) {
		const mid = clean.indexOf('" to "', MOVE_PREFIX.length)
		if (mid > MOVE_PREFIX.length) {
			const from = clean.slice(MOVE_PREFIX.length, mid)
			const to = clean.slice(mid + '" to "'.length, -1)
			if (from && to) return {kind: 'move', from, to}
		}
	}

	const sidecar = /^\[info\] Writing video (?:description|metadata as JSON|thumbnail \d+) to:\s+(.+)$/.exec(clean)
	if (sidecar?.[1]) return {kind: 'artifact', path: sidecar[1]}

	const sleep = /Sleeping (\d+(?:\.\d+)?) seconds/.exec(clean)
	if (sleep?.[1]) return {kind: 'sleep', seconds: Math.round(Number.parseFloat(sleep[1]))}

	if (clean === SPONSORBLOCK_FETCH) return {kind: 'sponsorblock-fetch'}

	if (clean.includes(SPONSORBLOCK_RETRY_MARKER)) {
		const pair = parseRetryingPair(clean)
		if (pair) return {kind: 'sponsorblock-retry', ...pair}
	}

	if (clean.includes(GOT_ERROR_MARKER)) {
		const pair = parseRetryingPair(clean)
		if (pair) return {kind: 'transfer-retry', ...pair}
	}

	const postprocess = postprocessPhase(clean)
	if (postprocess) {
		const destination = /^\[(?:ExtractAudio\]|(?:VideoConvertor|VideoRemuxer)\] (?:Converting|Remuxing) video from \S+ to \S+;) Destination:\s+(.+)$/.exec(clean)
		return {kind: 'postprocess', phase: postprocess, ...(destination?.[1] ? {path: destination[1]} : {})}
	}

	return {kind: 'progress', raw: clean}
}

function postprocessPhase(line: string): YtDlpPostprocessPhase | null {
	if (line.startsWith('[ExtractAudio]')) return 'extractingAudio'
	if (line.startsWith('[VideoConvertor]') || line.startsWith('[VideoRemuxer]')) return 'convertingVideo'
	if (line.startsWith('[EmbedThumbnail]') || line.startsWith('[Metadata]') || line.startsWith('[FixupM4a]') || line.startsWith('[FixupM3u8]')) return 'embeddingMetadata'
	if (line.startsWith('[MoveFiles]')) return 'movingFiles'
	return null
}
