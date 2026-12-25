import {mkdir, readFile, rename, unlink, writeFile} from 'node:fs/promises'
import {dirname} from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import Store from 'electron-store'
import log from 'electron-log/main.js'
import type {z} from 'zod'
import type {QueueItem} from '@shared/types.js'
import {QUEUE_STATUS, type DownloadProfileSubtitleSource} from '@shared/schemas.js'
import type {SubtitleRequest} from '@shared/subtitleTracks.js'
import {queueItemSchema} from '@shared/queueItemSchema.js'
import {fail, ok, type Result} from '@shared/result.js'
import {DEFAULT_FILENAME_TEMPLATE} from '@shared/filenameTemplate.js'
import {DEFAULT_PLAYLIST_PROBE_LIMIT} from '@shared/constants.js'
import {QueueResumeLifecycle} from '@main/services/download/QueueResumeLifecycle.js'

const logger = log.scope('queue')

interface QueueData {
	items: QueueItem[]
	// Global "queue paused" flag — persists user intent across app restart.
	// Without this, a quit-with-pause would silently auto-resume on next boot
	// because the in-memory flag resets to false.
	schedulerPaused?: boolean
}

// Pre-validation migrators for upgrades across schema breaks. Each migrator
// is per-row, like load()'s validation.
//
// Beta-shape error: `{ key, rawMessage }` → new `{ kind, raw }`.
function migrateLegacyError(raw: Record<string, unknown>): Record<string, unknown> {
	const error = raw.error as {key?: unknown; rawMessage?: unknown; kind?: unknown; raw?: unknown} | null | undefined
	if (!error || typeof error !== 'object') return raw
	if ('kind' in error && typeof error.kind === 'string') return raw
	if ('key' in error || 'rawMessage' in error) {
		const kind = typeof error.key === 'string' ? error.key : 'unknown'
		const rawText = typeof error.rawMessage === 'string' ? error.rawMessage : ''
		return {...raw, error: {kind, raw: rawText}}
	}
	return raw
}

// Status enum migration:
//   downloading → pending (in-flight at last save, restart loses the process)
//   paused + downloadJobId → paused-held (we never persisted tempDir before;
//     mid-download .part files survive in outputDir and yt-dlp --continue
//     picks them up on the next start)
//   paused + !downloadJobId → paused-held
//   strip downloadJobId
function migrateLegacyStatus(raw: Record<string, unknown>): Record<string, unknown> {
	const status = raw.status
	const out = {...raw}
	if (status === 'downloading') {
		out.status = QUEUE_STATUS.pending
		out.progressPercent = 0
		out.progressDetail = null
	} else if (status === 'paused') {
		out.status = QUEUE_STATUS.pausedHeld
		out.progressPercent = 0
		out.progressDetail = null
	}
	// Strip the legacy downloadJobId field — replaced by lastJobId, but a
	// restored queue has no live jobs so we just drop it.
	if ('downloadJobId' in out) {
		delete out.downloadJobId
	}
	return out
}

// Queue items persisted before filename templates carry a compiled yt-dlp
// output template under `job.outputTemplate`. `ranged-format` jobs *require* a
// template, so without this every legacy playlist item would be dropped on
// upgrade. Only two shapes were ever emitted, so map them back exactly;
// anything else falls through to the default rather than being trusted as
// Creelbox syntax.
const LEGACY_OUTPUT_TEMPLATES: Record<string, string> = {'%(title).200B [%(id)s].%(ext)s': '{title} [{id}]', '%(title).200B.%(ext)s': '{title}'}

function migrateLegacyOutputTemplate(row: Record<string, unknown>): Record<string, unknown> {
	const job = row.job
	if (typeof job !== 'object' || job === null) return row
	const jobRecord = job as Record<string, unknown>
	if (!('outputTemplate' in jobRecord)) return row

	const {outputTemplate, ...rest} = jobRecord
	if (typeof rest.filenameTemplate === 'string') return {...row, job: rest}
	const legacy = typeof outputTemplate === 'string' ? (LEGACY_OUTPUT_TEMPLATES[outputTemplate] ?? DEFAULT_FILENAME_TEMPLATE) : DEFAULT_FILENAME_TEMPLATE
	return {...row, job: {...rest, filenameTemplate: legacy}}
}

// Jobs saved before subtitle requests held `languages` plus the yt-dlp flags.
// Codes (`languagesAreCodes`) become a languages request with the source the
// flags stood for. Exact keys from a job that fetched one kind of track become
// a tracks request of that kind. A job that fetched both asked yt-dlp for each
// bare key from whichever kind the video had, uploaded first, and does not say
// which: such a key becomes both tracks, which asks yt-dlp the same. An `-orig`
// key is always the automatic caption. Anything else is left for validation
// to reject.
function legacySubtitleSource(subtitles: Record<string, unknown>): DownloadProfileSubtitleSource {
	if (subtitles.writeAuto !== true) return 'manual-only'
	if (subtitles.autoOnly === true) return 'auto-only'
	return subtitles.autoAlongsideManual === true ? 'manual-and-auto' : 'manual-first'
}

function legacySubtitleRequest(subtitles: Record<string, unknown>, languages: string[]): SubtitleRequest {
	const source = legacySubtitleSource(subtitles)
	if (subtitles.languagesAreCodes === true) return {kind: 'languages', languages, source}
	if (source === 'manual-only' || source === 'auto-only') return {kind: 'tracks', tracks: languages.map(key => ({key, auto: source === 'auto-only'}))}
	return {
		kind: 'tracks',
		tracks: languages.flatMap(key =>
			key.endsWith('-orig')
				? [{key, auto: true}]
				: [
						{key, auto: false},
						{key, auto: true}
					]
		)
	}
}

function migrateLegacySubtitleOptions(row: Record<string, unknown>): Record<string, unknown> {
	const job = row.job
	if (typeof job !== 'object' || job === null) return row
	const jobRecord = job as Record<string, unknown>
	const subtitles = jobRecord.subtitles
	if (typeof subtitles !== 'object' || subtitles === null || 'request' in subtitles) return row
	const {languages, writeAuto: _writeAuto, autoOnly: _autoOnly, autoAlongsideManual: _alongside, languagesAreCodes: _codes, ...rest} = subtitles as Record<string, unknown>
	if (!Array.isArray(languages) || !languages.every((language): language is string => typeof language === 'string')) return row
	return {...row, job: {...jobRecord, subtitles: {...rest, request: legacySubtitleRequest(subtitles as Record<string, unknown>, languages)}}}
}

// Up to 0.7.3 a needs-choice row asked one of two things: how many of a
// playlist past the load limit (`playlist-cap`), or whether to review a link
// that turned out to be a list (`playlist-review`). Both are the one size
// question now; anything else is left for validation to judge. A review row
// never stored whether its load hit the limit, so one whose count reached
// today's load limit is taken as cut there.
function migrateLegacyChoice(row: Record<string, unknown>, loadLimit: number): Record<string, unknown> {
	const {choice} = row
	if (typeof choice !== 'object' || choice === null) return row
	const legacy = choice as {kind?: unknown; loaded?: unknown; count?: unknown}
	if (legacy.kind === 'playlist-cap') return {...row, choice: {kind: 'list-size', loaded: legacy.loaded, capped: true}}
	if (legacy.kind === 'playlist-review') return {...row, choice: {kind: 'list-size', loaded: legacy.count, capped: typeof legacy.count === 'number' && legacy.count >= loadLimit}}
	return row
}

function migrateRow(raw: unknown, loadLimit: number): unknown {
	if (typeof raw !== 'object' || raw === null) return raw
	let out = raw as Record<string, unknown>
	out = migrateLegacyError(out)
	out = migrateLegacyStatus(out)
	out = migrateLegacyOutputTemplate(out)
	out = migrateLegacySubtitleOptions(out)
	out = migrateLegacyChoice(out, loadLimit)
	return out
}

interface RowIssue {
	field: string
	code: string
}

// Field and code only: a message or a value could carry the row's link or folder.
function rowIssues(error: z.ZodError): RowIssue[] {
	return error.issues.map(issue => ({field: issue.path.join('.'), code: issue.code}))
}

function errorCode(error: unknown): string {
	if (!(error instanceof Error)) return 'unknown'
	return 'code' in error && typeof error.code === 'string' ? error.code : error.name
}

const TRANSIENT_LOCK_CODES = new Set(['EBUSY', 'EPERM', 'EACCES'])
const LOCK_RETRY_DELAYS_MS: readonly number[] = [25, 50, 100, 200, 400]

export interface QueueStoreOptions {
	// The playlist load limit the settings hold now, for rows saved before
	// they stored whether their load hit it.
	playlistLoadLimit?: () => number
}

export class QueueStore {
	private readonly store: Store<QueueData>
	private readonly filePath: string
	private readonly playlistLoadLimit: () => number
	// The fault each refused row was logged with: every later save meets it again.
	private refusedRows = new Map<string, string>()
	// Last successfully loaded/written items so fallback checks never block on sync disk reads.
	private savedItems: QueueItem[] | null = null
	// Strict promise serialization: concurrent save() calls never interleave or overtake.
	private writeQueue: Promise<void> = Promise.resolve()
	private tmpSeq = 0

	constructor(userDataPath: string, options: QueueStoreOptions = {}) {
		this.store = new Store<QueueData>({name: 'queue', cwd: userDataPath, defaults: {items: []}, clearInvalidConfig: true})
		this.filePath = this.store.path
		this.playlistLoadLimit = options.playlistLoadLimit ?? (() => DEFAULT_PLAYLIST_PROBE_LIMIT)
	}

	// QueueService is the queue-of-record; QueueStore is pure persistence
	// behind it. save() takes the in-memory snapshot and writes it atomically
	// and asynchronously to disk. Cancelled items are stripped; running items
	// are demoted to pending (keeping tempDir for crash recovery).
	//
	// Each row is validated on its own, like load(): a refused row keeps the form
	// the file already holds, or is left out if it has none, and the rest is
	// saved. The result is a failure whenever the file is not the whole queue.
	save(items: QueueItem[], schedulerPaused = false): Promise<Result<void>> {
		const snapshot = [...items]
		const next = this.writeQueue.then(() => this.writeAsync(snapshot, schedulerPaused))
		this.writeQueue = next.then(
			() => undefined,
			() => undefined
		)
		return next
	}

	private async writeAsync(items: QueueItem[], schedulerPaused: boolean): Promise<Result<void>> {
		let tmpPath: string | null = null
		try {
			const previousSaved = this.savedItems ?? this.readSavedItemsSyncFallback()
			const refused = new Map<string, string>()
			const toStore = items.flatMap((item): QueueItem[] => {
				const persisted = QueueResumeLifecycle.prepareItemForPersistence(item)
				if (!persisted) return []
				const validated = queueItemSchema.safeParse(persisted)
				if (validated.success) return [validated.data]
				const previous = this.savedForm(item.id, previousSaved)
				const issues = rowIssues(validated.error)
				const fault = JSON.stringify(issues)
				if (this.refusedRows.get(item.id) !== fault) logger.error('Queue row refused by its schema', {itemId: item.id, issues, savedForm: previous ? 'previous' : 'none'})
				refused.set(item.id, fault)
				return previous ? [previous] : []
			})
			this.refusedRows = refused
			const payload = JSON.stringify({items: toStore, schedulerPaused}, null, '\t')
			await mkdir(dirname(this.filePath), {recursive: true})
			tmpPath = `${this.filePath}.${process.pid}.${++this.tmpSeq}.tmp`
			await writeFile(tmpPath, payload, {encoding: 'utf8', mode: 0o600})
			await this.renameWithRetry(tmpPath, this.filePath)
			tmpPath = null
			this.savedItems = toStore
			return refused.size === 0 ? ok(undefined) : fail({code: 'validation', message: `${refused.size} queue row(s) could not be saved`})
		} catch (error) {
			if (tmpPath) await unlink(tmpPath).catch(() => undefined)
			// The code alone: the message names the file, and so the user's folder.
			return fail({code: 'unknown', message: `The queue file could not be written (${errorCode(error)})`})
		}
	}

	private async renameWithRetry(from: string, to: string): Promise<void> {
		let lastError: unknown
		for (let attempt = 0; attempt <= LOCK_RETRY_DELAYS_MS.length; attempt++) {
			try {
				await rename(from, to)
				return
			} catch (error) {
				lastError = error
				const code = errorCode(error)
				const waitMs = LOCK_RETRY_DELAYS_MS[attempt]
				if (!TRANSIENT_LOCK_CODES.has(code) || waitMs === undefined) throw error
				await delay(waitMs)
			}
		}
		throw lastError
	}

	private readSavedItemsSyncFallback(): unknown[] {
		try {
			const raw: unknown = this.store.get('items')
			return Array.isArray(raw) ? raw : []
		} catch {
			return []
		}
	}

	private savedForm(itemId: string, saved: readonly unknown[]): QueueItem | undefined {
		const row: unknown = saved.find((candidate: unknown) => typeof candidate === 'object' && candidate !== null && 'id' in candidate && candidate.id === itemId)
		const validated = queueItemSchema.safeParse(migrateRow(row, this.playlistLoadLimit()))
		return validated.success ? validated.data : undefined
	}

	// Each row is migrated and validated on its own: a row this version cannot
	// read (a newer shape after a downgrade, a placeholder saved before rows
	// kept their probe mode, damage on disk) is dropped and counted, and the
	// rest of the queue loads. Only a payload that is not a list fails.
	async load(): Promise<Result<{items: QueueItem[]; schedulerPaused: boolean}>> {
		let parsed: unknown
		try {
			const text = await readFile(this.filePath, 'utf8')
			parsed = JSON.parse(text)
		} catch (error) {
			if (errorCode(error) === 'ENOENT') {
				this.savedItems = []
				return ok({items: [], schedulerPaused: false})
			}
			// Fall back to electron-store's clearInvalidConfig semantics for corrupted JSON.
			this.savedItems = []
			return fail({code: 'validation', message: 'Queue file is corrupted: the queue is not a list'})
		}
		const record = typeof parsed === 'object' && parsed !== null ? (parsed as Record<string, unknown>) : null
		const raw: unknown = record?.items
		if (!Array.isArray(raw)) return fail({code: 'validation', message: 'Queue file is corrupted: the queue is not a list'})
		const items: QueueItem[] = []
		const issues: string[] = []
		const loadLimit = this.playlistLoadLimit()
		for (const row of raw) {
			const validated = queueItemSchema.safeParse(migrateRow(row, loadLimit))
			if (validated.success) items.push(validated.data)
			else issues.push(validated.error.issues[0]?.message ?? 'schema mismatch')
		}
		if (issues.length > 0) logger.warn('Dropped queue rows that failed validation', {rejected: issues.length, kept: items.length, firstIssue: issues[0]})
		const schedulerPaused = record?.schedulerPaused === true
		this.savedItems = items
		return ok({items, schedulerPaused})
	}
}
