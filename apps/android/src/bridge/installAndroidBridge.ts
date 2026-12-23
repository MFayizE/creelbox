import {Network} from '@capacitor/network'
import {fail, ok, type Result} from '@shared/result.js'
import {QUEUE_STATUS, STATUS_KEY} from '@shared/schemas.js'
import {admitAgainstLive, canApplyQueueActionToItem} from '@shared/queueActions.js'
import {illegalTransition, transition, type QueueEvent} from '@shared/queueTransition.js'
import {requestedSubtitles, requestFetchesAuto} from '@shared/subtitleTracks.js'
import type {AppSettings, ProbeError, ProbeResult, QueueActionSkippedItem, QueueItem, QueueSchedulerEventPayload, QueueSnapshotPayload, QueueTransferEventPayload, QueueTransferSample} from '@shared/types.js'
import type {AppApi, SettingsPatch} from '@shared/api.js'
import {installBrowserMock} from '@renderer/browserMock.js'
import {createIntakeMock} from '@renderer/dev/intakeMock.js'
import type {SharedIntentPayload} from './insetsPlugin.js'
import {CreelboxEngine, isNativeAndroidEngineAvailable, parseNativeProbeJson, type NativeDownloadProgressEvent, type NativeDownloadResult} from './androidEnginePlugin.js'
import {acknowledgeResult, parseFinishedDownload, PAUSED_BY_TIME_LIMIT, readNativeDownloads, releaseDownloadService, rowAfterAppStop, rowAfterMissedResult, rowWithResult, type FinishedDownload} from './downloadResults.js'
import {rowsForPost} from './postRows.js'
import {readPersistedQueue, savePersistedQueue} from './queueStorage.js'
import {isWifiOnlyEnabled, readPersistedSafFolder, savePersistedSafFolder, type PersistedSafFolder} from './savePreferences.js'
import {heldForStorage, isHeldForStorage, storageRefusal} from './storageAccess.js'
import {createNativeExploreApi, isNativeAndroidExploreAvailable} from './androidExplorePlugin.js'
import {createNativeAndroidUpdater} from './androidUpdater.js'

declare const __CREELBOX_ANDROID_VERSION__: string

const SETTINGS_STORAGE_KEY = 'creelbox:android:settings:v1'
const openedLinkListeners = new Set<(url: string) => void>()
const pendingIncomingUrls: string[] = []

function resolveMaxHeightFromJob(job: QueueItem['job']): number | undefined {
	if (job.kind === 'ranged-format' && job.intent.kind !== 'audio-only') {
		const tier = job.intent.tier
		if (tier === 'best') return undefined
		const n = Number(tier)
		return Number.isFinite(n) && n > 0 ? n : undefined
	}
	return undefined
}

export function dispatchIncomingAndroidUrl(payload: SharedIntentPayload): void {
	const raw = payload.url.trim()
	if (!raw) return
	if (openedLinkListeners.size === 0) {
		pendingIncomingUrls.push(raw)
		return
	}
	for (const listener of openedLinkListeners) {
		listener(raw)
	}
}

function readPersistedSettings(): Partial<AppSettings> | null {
	try {
		const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY)
		if (!raw) return null
		const parsed: unknown = JSON.parse(raw)
		return typeof parsed === 'object' && parsed !== null ? parsed : null
	} catch {
		return null
	}
}

function savePersistedSettings(settings: AppSettings): void {
	try {
		window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
	} catch {
		// Ignore storage quota errors
	}
}

function createNativeAndroidOverrides(baseApi: AppApi): AppApi {
	const queueItems: QueueItem[] = readPersistedQueue()
	const queueItemById = new Map<string, QueueItem>(queueItems.map(item => [item.id, item]))
	const jobLogsById = new Map<string, string[]>()
	const appendJobLog = (jobId: string, line: string): void => {
		const list = jobLogsById.get(jobId) ?? []
		const ts = new Date().toLocaleTimeString([], {hour12: false})
		list.push(`[${ts}] ${line}`)
		if (list.length > 80) list.shift()
		jobLogsById.set(jobId, list)
	}
	const formatSpeedMb = (bps?: number): string => (bps && bps > 0 ? `${(bps / (1024 * 1024)).toFixed(1)} MB/s` : '')
	const formatSizeMb = (bytes?: number | null): string => (bytes && bytes > 0 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : '')
	let safFolder: PersistedSafFolder | null = readPersistedSafFolder()
	let schedulerPaused = false
	let pausedByNetwork = false
	let activeItemId: string | null = null
	// Downloads of an earlier page that still run. Nothing else starts until they end.
	const adoptedJobIds = new Set<string>()
	let holdsDownloadService = false
	let notifPrompted = false
	let activeTransfer: Record<string, QueueTransferSample> = {}
	let activeProbeJobId: string | null = null

	const snapshotListeners = new Set<(payload: QueueSnapshotPayload) => void>()
	const addedListeners = new Set<(payload: {items: QueueItem[]; atIdx: number}) => void>()
	const updatedListeners = new Set<(payload: {item: QueueItem}) => void>()
	const removedListeners = new Set<(payload: {itemId: string}) => void>()
	const schedulerListeners = new Set<(payload: QueueSchedulerEventPayload) => void>()
	const transferListeners = new Set<(payload: QueueTransferEventPayload) => void>()

	const emitUpdated = (item: QueueItem): void => {
		for (const listener of updatedListeners) listener({item})
	}
	const emitTransfer = (): void => {
		const payload: QueueTransferEventPayload = {items: {...activeTransfer}}
		for (const listener of transferListeners) listener(payload)
	}
	const setQueueItem = (nextItem: QueueItem, immediatePersist = true): void => {
		const idx = queueItems.findIndex(i => i.id === nextItem.id)
		if (idx < 0) return
		queueItems[idx] = nextItem
		queueItemById.set(nextItem.id, nextItem)
		savePersistedQueue(queueItems, immediatePersist)
		emitUpdated(nextItem)
	}
	const removeQueueItem = (itemId: string): void => {
		const idx = queueItems.findIndex(i => i.id === itemId)
		if (idx < 0) return
		queueItems.splice(idx, 1)
		queueItemById.delete(itemId)
		savePersistedQueue(queueItems)
		for (const listener of removedListeners) listener({itemId})
	}
	// Puts `rows` where the row `itemId` was. `added` replaces a row of the same id, so its details stay open.
	const swapQueueItem = (itemId: string, rows: QueueItem[]): void => {
		const atIdx = queueItems.findIndex(i => i.id === itemId)
		if (atIdx < 0) return
		queueItems.splice(atIdx, 1, ...rows)
		queueItemById.delete(itemId)
		for (const row of rows) queueItemById.set(row.id, row)
		savePersistedQueue(queueItems)
		for (const listener of addedListeners) listener({items: rows, atIdx})
	}
	// Quick Pull gave the engine a post: one row per item takes the place of the row that ran.
	const expandPost = (row: QueueItem, answer: NativeDownloadResult): void => {
		const rows = rowsForPost(row, answer)
		if (rows.length === 0) {
			setQueueItem({...row, status: QUEUE_STATUS.error, progressDetail: null, finishedAt: new Date().toISOString(), error: {kind: 'unknown', raw: 'Could not read the items of this post'}})
			return
		}
		const others = queueItems.filter(i => i.id !== row.id)
		const admission = admitAgainstLive(rows, others)
		if (!admission.ok) {
			removeQueueItem(row.id)
			return
		}
		const [first, ...rest] = admission.admitted
		appendJobLog(row.id, `Post with ${rows.length} items: queued ${admission.admitted.length}`)
		swapQueueItem(row.id, [{...first, id: row.id}, ...rest])
	}
	const isPlaceholder = (item: QueueItem): boolean => item.status === QUEUE_STATUS.probing || item.status === QUEUE_STATUS.needsChoice

	const applyProbeStageEvent = (itemId: string, evt: QueueEvent): Promise<Result<void>> => {
		const item = queueItemById.get(itemId)
		if (!item || illegalTransition(item, evt)) return Promise.resolve(fail({code: 'validation', message: `${evt.kind} is a stale signal`}))
		setQueueItem(transition(item, evt))
		return Promise.resolve(ok(undefined))
	}

	// Listen to real Chaquopy yt-dlp download progress ticks
	void CreelboxEngine.addListener('downloadProgress', (evt: NativeDownloadProgressEvent) => {
		const current = queueItemById.get(evt.jobId)
		if (!current || current.status !== QUEUE_STATUS.running) return
		const isPreparing = evt.status === 'preparing'
		const isSaving = evt.status === 'saving'
		const speedStr = formatSpeedMb(evt.speedBps)
		const dlStr = formatSizeMb(evt.downloadedBytes)
		const totStr = formatSizeMb(evt.totalBytes)
		const parts = [`${Math.round(evt.percent)}%`]
		if (speedStr) parts.push(speedStr)
		if (dlStr && totStr) parts.push(`${dlStr} / ${totStr}`)
		else if (dlStr) parts.push(dlStr)
		const detail = isPreparing ? 'Fetching stream…' : isSaving ? 'Merging & saving to folder…' : parts.join(' · ')
		const nextTitle = evt.title && evt.title.trim().length > 0 ? evt.title.trim() : current.title
		const nextThumb = evt.thumbnail && evt.thumbnail.trim().length > 0 ? evt.thumbnail.trim() : current.thumbnail
		if (evt.title && evt.title.trim().length > 0) appendJobLog(evt.jobId, `Metadata: ${evt.title.trim()}`)
		if (isSaving) appendJobLog(evt.jobId, 'Merging HD tracks & writing to storage…')
		setQueueItem({...current, title: nextTitle, thumbnail: nextThumb, progressPercent: isPreparing ? 0 : evt.percent, progressDetail: detail, lastStatus: {key: isSaving ? STATUS_KEY.movingFiles : STATUS_KEY.startingYtdlp}}, false)
		if (evt.speedBps && evt.speedBps > 0 && !isSaving) {
			activeTransfer[evt.jobId] = {speedBps: evt.speedBps, etaSeconds: typeof evt.etaSeconds === 'number' ? evt.etaSeconds : undefined}
		} else {
			delete activeTransfer[evt.jobId]
		}
		emitTransfer()
	})

	const pauseScheduler = (): void => {
		schedulerPaused = true
		for (const listener of schedulerListeners) listener({paused: true})
	}

	void CreelboxEngine.addListener('fgsTimeout', () => {
		pauseScheduler()
		for (const item of queueItems) {
			if (item.status === QUEUE_STATUS.running) {
				setQueueItem({...item, status: QUEUE_STATUS.pausedActive, progressDetail: PAUSED_BY_TIME_LIMIT})
			}
		}
	})

	void CreelboxEngine.addListener('fgsRefused', ({message}) => {
		if (activeItemId !== null) appendJobLog(activeItemId, `Android refused the download service, so it may stop this download in the background: ${message}`)
	})

	void Network.addListener('networkStatusChange', status => {
		if (!status.connected) {
			if (activeItemId !== null || queueItems.some(item => item.status === QUEUE_STATUS.pending)) {
				pausedByNetwork = true
				for (const item of queueItems) {
					if (item.status === QUEUE_STATUS.running) {
						void CreelboxEngine.cancelJob({jobId: item.id})
						setQueueItem({...item, status: QUEUE_STATUS.pausedActive, progressDetail: 'Waiting for internet connection…'})
					} else if (item.status === QUEUE_STATUS.pending) {
						setQueueItem({...item, status: QUEUE_STATUS.pausedHeld, progressDetail: 'Waiting for internet connection…'})
					}
				}
			}
			return
		}
		if (pausedByNetwork) {
			void CreelboxEngine.getNetworkInfo()
				.then(net => {
					if (!net.connected) return
					if (net.metered && isWifiOnlyEnabled()) return
					pausedByNetwork = false
					for (const item of queueItems) {
						if (item.status === QUEUE_STATUS.pausedActive || item.status === QUEUE_STATUS.pausedHeld) {
							setQueueItem({...item, status: QUEUE_STATUS.pending, progressDetail: null})
						}
					}
					maybeStartNext()
				})
				.catch(() => undefined)
		}
	})

	const releaseHeldForStorage = (): void => {
		for (const row of queueItems.filter(isHeldForStorage)) setQueueItem({...row, status: QUEUE_STATUS.pending, progressDetail: null, error: null})
	}

	const outputLabel = (): string => safFolder?.displayName ?? 'Downloads/Creelbox'

	// Stores what became of a download that no page was waiting for.
	const applyMissedResult = (result: FinishedDownload): void => {
		const row = queueItemById.get(result.jobId)
		if (result.code === 'multi_item') {
			if (row?.status === QUEUE_STATUS.running) expandPost(row, result)
			return
		}
		if (result.code === 'timeout') pauseScheduler()
		const next = rowAfterMissedResult(row, result, outputLabel())
		if (next) setQueueItem(next)
		void acknowledgeResult(result.jobId)
	}

	let reconciled = false
	let startAsked = false
	// The page may have been gone while downloads went on: catch up before anything starts.
	const catchUp = async (): Promise<void> => {
		const {activeJobIds, results} = await readNativeDownloads()
		for (const result of results) applyMissedResult(result)
		const ended = new Set(results.map(result => result.jobId))
		for (const jobId of activeJobIds) if (!ended.has(jobId)) adoptedJobIds.add(jobId)
		activeItemId = [...adoptedJobIds][0] ?? null
		for (const row of queueItems.filter(i => i.status === QUEUE_STATUS.running && !adoptedJobIds.has(i.id))) setQueueItem(rowAfterAppStop(row))
		reconciled = true
		holdsDownloadService = true
		if (startAsked || results.length > 0) maybeStartNext()
		else if (activeItemId === null) letServiceGo()
	}
	// Listens before it asks, so that no end falls in between.
	void CreelboxEngine.addListener('downloadFinished', event => {
		const result = parseFinishedDownload(event)
		// The event can arrive before the answer that names its job.
		void caughtUp.then(() => {
			// A download this page started settles where it was started.
			if (!result || !adoptedJobIds.delete(result.jobId)) return
			delete activeTransfer[result.jobId]
			emitTransfer()
			applyMissedResult(result)
			activeItemId = [...adoptedJobIds][0] ?? null
			maybeStartNext()
		})
	})
	const caughtUp = catchUp()

	const letServiceGo = (): void => {
		if (!holdsDownloadService) return
		holdsDownloadService = false
		void releaseDownloadService()
	}

	const maybeStartNext = (): void => {
		if (!reconciled) {
			startAsked = true
			return
		}
		if (activeItemId !== null) return
		const next = schedulerPaused ? undefined : queueItems.find(item => item.status === QUEUE_STATUS.pending)
		if (!next) {
			letServiceGo()
			return
		}
		activeItemId = next.id
		void runNativeDownload(next)
	}

	const runNativeDownload = async (item: QueueItem): Promise<void> => {
		try {
			const net = await CreelboxEngine.getNetworkInfo()
			if (!net.connected) {
				pausedByNetwork = true
				setQueueItem({...item, status: QUEUE_STATUS.pausedHeld, progressDetail: 'Waiting for internet connection…'})
				if (activeItemId === item.id) activeItemId = null
				letServiceGo()
				return
			}
			if (net.metered && isWifiOnlyEnabled()) {
				pausedByNetwork = true
				setQueueItem({...item, status: QUEUE_STATUS.pausedHeld, progressDetail: 'Waiting for Wi-Fi (metered data paused)'})
				if (activeItemId === item.id) activeItemId = null
				letServiceGo()
				return
			}
		} catch {
			// Proceed if network probe fails
		}

		const refusal = await storageRefusal(safFolder?.treeUri)
		// The user may have paused, cancelled or removed the row while Android was asking.
		const current = queueItemById.get(item.id)
		if (refusal !== null || current?.status !== QUEUE_STATUS.pending) {
			// Every waiting row needs the same access: hold them all, not ask again for each.
			if (refusal !== null) for (const row of queueItems.filter(i => i.status === QUEUE_STATUS.pending)) setQueueItem(heldForStorage(row, refusal))
			if (activeItemId === item.id) activeItemId = null
			maybeStartNext()
			return
		}
		releaseHeldForStorage()

		setQueueItem({...current, status: QUEUE_STATUS.running, progressPercent: 0, progressDetail: 'Starting yt-dlp…', lastStatus: {key: STATUS_KEY.startingYtdlp}, error: null})

		try {
			if (!notifPrompted) {
				notifPrompted = true
				void CreelboxEngine.requestNotificationPermission()
			}
			const job = item.job
			const audioOnly = job.kind === 'audio-convert' || (job.kind === 'ranged-format' && job.intent.kind === 'audio-only')
			const formatSelector = job.kind === 'single-format' ? job.formatId : job.kind === 'audio-convert' ? (job.formatId ?? '') : job.kind === 'ranged-format' ? (job.formatSelector ?? '') : ''
			const maxHeight = resolveMaxHeightFromJob(job)
			const cookieFile = cachedSettings?.common.cookiesMode === 'file' && cachedSettings.common.cookiesPath ? cachedSettings.common.cookiesPath : undefined
			const jobSubs = job.kind !== 'unresolved' ? job.subtitles : undefined
			const subLanguages = jobSubs ? requestedSubtitles(jobSubs.request) : []
			const subtitleLangs = subLanguages.length > 0 ? subLanguages.join(',') : undefined
			const includeAutoSubs = jobSubs ? requestFetchesAuto(jobSubs.request) : false
			holdsDownloadService = true
			const res = await CreelboxEngine.startDownload({
				jobId: item.id,
				url: item.url,
				formatSelector,
				audioOnly,
				subfolder: '',
				treeUri: safFolder?.treeUri,
				title: item.title,
				maxHeight,
				cookieFile,
				subtitleLangs,
				includeAutoSubs,
				...(item.sourceItem ? {itemIndex: item.sourceItem.index, itemId: item.sourceItem.id} : {})
			})

			delete activeTransfer[item.id]
			emitTransfer()

			const latest = queueItemById.get(item.id)
			if (!latest || latest.status === QUEUE_STATUS.cancelled || latest.status === QUEUE_STATUS.pausedActive) {
				return
			}

			if (res.code === 'multi_item') {
				// Anything but running means the user stopped this row while the post was read.
				if (latest.status === QUEUE_STATUS.running) expandPost(latest, res)
				return
			}
			const finished = rowWithResult(latest, res, outputLabel())
			if (res.ok) appendJobLog(item.id, `Saved ${finished.artifacts[0]?.fileName} (${formatSizeMb(res.fileSize) || 'complete'}) -> ${finished.outputDir}`)
			setQueueItem(finished)
		} catch (error) {
			delete activeTransfer[item.id]
			emitTransfer()
			const latest = queueItemById.get(item.id)
			if (latest && latest.status === QUEUE_STATUS.running) {
				setQueueItem({...latest, status: QUEUE_STATUS.error, progressDetail: null, finishedAt: new Date().toISOString(), error: {kind: 'unknown', raw: error instanceof Error ? error.message : String(error)}})
			}
		} finally {
			// The row has it now, or the user stopped the row.
			void acknowledgeResult(item.id)
			if (activeItemId === item.id) activeItemId = null
			maybeStartNext()
		}
	}

	const probeNative = async (input: Parameters<AppApi['downloads']['probe']>[0]): Promise<Result<ProbeResult, ProbeError>> => {
		const jobId = input.ownerKey ?? `probe-${Date.now()}`
		activeProbeJobId = jobId
		try {
			const cookieFile = cachedSettings?.common.cookiesMode === 'file' && cachedSettings.common.cookiesPath ? cachedSettings.common.cookiesPath : undefined
			const raw = await CreelboxEngine.probe({url: input.url, playlistMode: input.playlistMode ?? 'auto', jobId, cookieFile})
			const parsed = parseNativeProbeJson(raw.json, input.url)
			if (!parsed.ok) {
				if (parsed.code === 'cancelled') {
					return fail({kind: 'other', code: 'cancelled', message: parsed.message})
				}
				return fail({kind: 'ytdlp', error: {kind: 'unknown', raw: parsed.message}})
			}
			return ok(parsed.data)
		} catch (error) {
			return fail({kind: 'other', code: 'unknown', message: error instanceof Error ? error.message : String(error)})
		} finally {
			if (activeProbeJobId === jobId) activeProbeJobId = null
		}
	}

	let cachedSettings: AppSettings | null = null
	const getAndroidSettings = async (): Promise<Result<AppSettings>> => {
		if (cachedSettings) return ok(cachedSettings)
		const baseRes = await baseApi.settings.get()
		if (!baseRes.ok) return baseRes
		const persisted = readPersistedSettings()
		const persistedDir = persisted?.common?.defaultOutputDir
		const defaultDir = safFolder?.displayName ?? (persistedDir && persistedDir.length > 0 ? persistedDir : 'Downloads/Creelbox')
		cachedSettings = {...baseRes.data, common: {...baseRes.data.common, ...(persisted?.common ?? {}), defaultOutputDir: defaultDir}, playlist: {...baseRes.data.playlist, ...(persisted?.playlist ?? {})}, profiles: {...baseRes.data.profiles, ...(persisted?.profiles ?? {})}}
		return ok(cachedSettings)
	}
	// Prime cachedSettings eagerly so synchronous IntakeMockDeps.settings() always has Android defaults.
	void getAndroidSettings()

	const updateAndroidSettings = async (patch: SettingsPatch): Promise<Result<AppSettings>> => {
		const cur = await getAndroidSettings()
		if (!cur.ok) return cur
		cachedSettings = {...cur.data, common: patch.common ? {...cur.data.common, ...patch.common} : cur.data.common, playlist: patch.playlist ? {...cur.data.playlist, ...patch.playlist} : cur.data.playlist, profiles: patch.profiles ? {...cur.data.profiles, ...patch.profiles} : cur.data.profiles}
		savePersistedSettings(cachedSettings)
		return ok(cachedSettings)
	}

	const queueCmd: AppApi['queue']['cmd'] = {
		add: toAdd => {
			const admission = admitAgainstLive(toAdd, queueItems)
			if (!admission.ok) return Promise.resolve(fail({code: 'conflict', message: `Already queued: ${admission.duplicate.url}`}))
			const items = admission.admitted
			const atIdx = queueItems.length
			queueItems.push(...items)
			for (const item of items) queueItemById.set(item.id, item)
			savePersistedQueue(queueItems)
			for (const listener of addedListeners) listener({items, atIdx})
			maybeStartNext()
			return Promise.resolve(ok({ids: items.map(i => i.id), skippedAlreadyQueued: admission.skippedAlreadyQueued}))
		},
		getSnapshot: () => Promise.resolve(ok({items: [...queueItems], schedulerPaused})),
		start: ({itemId}) => {
			const item = queueItemById.get(itemId)
			if (item && item.status !== QUEUE_STATUS.done && item.status !== QUEUE_STATUS.cancelled) {
				setQueueItem({...item, status: QUEUE_STATUS.pending, error: null})
				maybeStartNext()
			}
			return Promise.resolve(ok(undefined))
		},
		pause: ({itemId}) => {
			const item = queueItemById.get(itemId)
			if (item?.status === QUEUE_STATUS.running) {
				void CreelboxEngine.cancelJob({jobId: itemId})
				setQueueItem({...item, status: QUEUE_STATUS.pausedActive})
			} else if (item?.status === QUEUE_STATUS.pending) {
				setQueueItem({...item, status: QUEUE_STATUS.pausedHeld})
			}
			return Promise.resolve(ok(undefined))
		},
		resume: ({itemId}) => {
			const item = queueItemById.get(itemId)
			if (item?.status === QUEUE_STATUS.pausedActive || item?.status === QUEUE_STATUS.pausedHeld) {
				setQueueItem({...item, status: QUEUE_STATUS.pending})
				maybeStartNext()
			}
			return Promise.resolve(ok(undefined))
		},
		cancel: ({itemId}) => {
			const targets = itemId === null ? [...queueItems] : [queueItemById.get(itemId)].filter((x): x is QueueItem => x !== undefined)
			for (const target of targets) {
				if (isPlaceholder(target)) {
					void CreelboxEngine.cancelJob({jobId: target.id})
					removeQueueItem(target.id)
				} else {
					if (target.status === QUEUE_STATUS.running) void CreelboxEngine.cancelJob({jobId: target.id})
					setQueueItem({...target, status: QUEUE_STATUS.cancelled, progressDetail: null, finishedAt: new Date().toISOString()})
				}
			}
			if (itemId === null && schedulerPaused) {
				schedulerPaused = false
				for (const listener of schedulerListeners) listener({paused: false})
			}
			return Promise.resolve(ok(undefined))
		},
		retry: ({itemId}) => {
			const item = queueItemById.get(itemId)
			if (item) {
				setQueueItem({...item, status: QUEUE_STATUS.pending, progressPercent: 0, error: null})
				maybeStartNext()
			}
			return Promise.resolve(ok(undefined))
		},
		clearCompleted: () => {
			for (const item of [...queueItems]) {
				if (item.status === QUEUE_STATUS.done) removeQueueItem(item.id)
			}
			return Promise.resolve(ok(undefined))
		},
		remove: ({itemId}) => {
			if (activeItemId === itemId) void CreelboxEngine.cancelJob({jobId: itemId})
			removeQueueItem(itemId)
			return Promise.resolve(ok(undefined))
		},
		replaceProbing: ({itemId, items}) => {
			const placeholder = queueItemById.get(itemId)
			if (!placeholder || !isPlaceholder(placeholder)) {
				return Promise.resolve(fail({code: 'validation', message: 'probing placeholder is no longer active'}))
			}
			const atIdx = queueItems.findIndex(i => i.id === itemId)
			removeQueueItem(itemId)
			const [only] = items
			const swapped = placeholder.listOffer && only && items.length === 1 ? [{...only, listOffer: placeholder.listOffer}] : items
			queueItems.splice(atIdx, 0, ...swapped)
			for (const item of swapped) queueItemById.set(item.id, item)
			savePersistedQueue(queueItems)
			for (const listener of addedListeners) listener({items: swapped, atIdx})
			maybeStartNext()
			return Promise.resolve(ok({ids: swapped.map(i => i.id), skippedAlreadyQueued: 0}))
		},
		setLane: ({itemId, lane}) => {
			const item = queueItemById.get(itemId)
			if (item) setQueueItem({...item, lane})
			return Promise.resolve(ok(undefined))
		},
		applySelectionAction: ({action, itemIds}) => {
			const appliedIds: string[] = []
			const skipped: QueueActionSkippedItem[] = []
			for (const itemId of itemIds) {
				const item = queueItemById.get(itemId)
				if (!item) {
					skipped.push({itemId, reason: 'not-found'})
					continue
				}
				if (!canApplyQueueActionToItem(action, item)) {
					skipped.push({itemId, status: item.status, reason: 'invalid-status'})
					continue
				}
				if (action === 'pause') {
					if (item.status === QUEUE_STATUS.running) {
						void CreelboxEngine.cancelJob({jobId: itemId})
						setQueueItem({...item, status: QUEUE_STATUS.pausedActive})
					} else if (item.status === QUEUE_STATUS.pending) {
						setQueueItem({...item, status: QUEUE_STATUS.pausedHeld})
					}
				} else if (action === 'resume' || action === 'retry') {
					setQueueItem({...item, status: QUEUE_STATUS.pending, error: null})
				} else if (action === 'cancel') {
					if (isPlaceholder(item)) removeQueueItem(itemId)
					else {
						if (item.status === QUEUE_STATUS.running) void CreelboxEngine.cancelJob({jobId: itemId})
						setQueueItem({...item, status: QUEUE_STATUS.cancelled, progressDetail: null, finishedAt: new Date().toISOString()})
					}
				} else if (action === 'remove') {
					if (item.status === QUEUE_STATUS.running) void CreelboxEngine.cancelJob({jobId: itemId})
					removeQueueItem(itemId)
				}
				appliedIds.push(itemId)
			}
			maybeStartNext()
			return Promise.resolve(ok({action, appliedIds, skipped}))
		},
		pauseAll: () => {
			pauseScheduler()
			const done: string[] = []
			for (const item of queueItems) {
				if (item.status === QUEUE_STATUS.running) {
					void CreelboxEngine.cancelJob({jobId: item.id})
					setQueueItem({...item, status: QUEUE_STATUS.pausedActive})
					done.push(item.id)
				} else if (item.status === QUEUE_STATUS.pending) {
					setQueueItem({...item, status: QUEUE_STATUS.pausedHeld})
					done.push(item.id)
				}
			}
			return Promise.resolve(ok({scheduler: 'paused' as const, done, failed: []}))
		},
		resumeAll: () => {
			schedulerPaused = false
			for (const listener of schedulerListeners) listener({paused: false})
			const done: string[] = []
			for (const item of queueItems) {
				if (item.status === QUEUE_STATUS.pausedActive || item.status === QUEUE_STATUS.pausedHeld) {
					setQueueItem({...item, status: QUEUE_STATUS.pending})
					done.push(item.id)
				}
			}
			maybeStartNext()
			return Promise.resolve(ok({scheduler: 'running' as const, done, failed: []}))
		},
		getLog: input => Promise.resolve(ok(jobLogsById.get(input.itemId) ?? ['No live log entries for this job yet.'])),
		changeOutputTarget: () => Promise.resolve(ok({outputDir: 'Downloads/Creelbox', items: [], skipped: []}))
	}

	const intakeNative = createIntakeMock({
		probe: input => probeNative(input),
		add: items => queueCmd.add(items),
		replaceProbing: input => queueCmd.replaceProbing(input),
		items: () => queueItems,
		transition: applyProbeStageEvent,
		settings: () => {
			if (!cachedSettings) throw new Error('Android settings not yet initialized')
			return cachedSettings
		},
		clearListOffer: (itemId: string) => {
			const item = queueItemById.get(itemId)
			if (item?.listOffer) setQueueItem({...item, listOffer: undefined})
		}
	})

	return {
		...baseApi,
		app: {
			...baseApi.app,
			warmUp: async input => {
				try {
					if (input?.force) {
						await CreelboxEngine.updateYtDlp().catch(() => undefined)
					}
					const info = await CreelboxEngine.warmUp()
					const baseWarmup = await baseApi.app.warmUp(input)
					if (!baseWarmup.ok) return baseWarmup
					return ok({...baseWarmup.data, dependencies: {...baseWarmup.data.dependencies, 'yt-dlp': {...baseWarmup.data.dependencies['yt-dlp'], state: 'runnable' as const, resolvedPath: `chaquopy:yt-dlp@${info.ytDlpVersion}`, versionOutput: info.ytDlpVersion}}})
				} catch {
					return baseApi.app.warmUp(input)
				}
			}
		},
		downloads: {
			...baseApi.downloads,
			probe: probeNative,
			probeCancel: () => {
				if (activeProbeJobId) void CreelboxEngine.cancelJob({jobId: activeProbeJobId})
				return Promise.resolve()
			},
			probeCancelOwned: ownerKey => {
				void CreelboxEngine.cancelJob({jobId: ownerKey})
				return Promise.resolve()
			},
			cancel: input => {
				const jobId = input?.jobId ?? activeItemId
				if (jobId) void CreelboxEngine.cancelJob({jobId})
				return Promise.resolve(ok({cancelled: Boolean(jobId)}))
			}
		},
		settings: {get: getAndroidSettings, update: updateAndroidSettings},
		intake: intakeNative,
		explore: isNativeAndroidExploreAvailable() ? createNativeExploreApi() : baseApi.explore,
		queue: {
			cmd: queueCmd,
			events: {
				onSnapshot: listener => {
					snapshotListeners.add(listener)
					return () => snapshotListeners.delete(listener)
				},
				onAdded: listener => {
					addedListeners.add(listener)
					return () => addedListeners.delete(listener)
				},
				onUpdated: listener => {
					updatedListeners.add(listener)
					return () => updatedListeners.delete(listener)
				},
				onRemoved: listener => {
					removedListeners.add(listener)
					return () => removedListeners.delete(listener)
				},
				onScheduler: listener => {
					schedulerListeners.add(listener)
					return () => schedulerListeners.delete(listener)
				},
				onTransfer: listener => {
					transferListeners.add(listener)
					return () => transferListeners.delete(listener)
				}
			}
		},
		dialog: {
			...baseApi.dialog,
			chooseFolder: async () => {
				const picked = await CreelboxEngine.chooseFolder()
				if (picked.cancelled || !picked.treeUri) {
					return ok({path: null})
				}
				const trimmedName = picked.displayName?.trim()
				const displayName = trimmedName && trimmedName.length > 0 ? trimmedName : 'Selected Folder'
				safFolder = {treeUri: picked.treeUri, displayName}
				savePersistedSafFolder(safFolder)
				releaseHeldForStorage()
				maybeStartNext()
				return ok({path: displayName})
			},
			chooseFile: async () => {
				const picked = await CreelboxEngine.chooseFile()
				if (picked.cancelled || !picked.path) {
					return ok({path: null})
				}
				return ok({path: picked.path})
			}
		},
		logs: {
			...baseApi.logs,
			saveDiagnostics: async () => {
				// These always go to Downloads, whatever folder is chosen.
				if ((await storageRefusal(undefined)) !== null) return fail({code: 'unknown', message: 'Allow storage access for Creelbox to save diagnostics to Downloads.'})
				const summary = `App version: ${window.appVersion}\nQueued items: ${queueItems.length}\nSAF folder: ${safFolder?.displayName ?? 'Downloads/Creelbox'}`
				const res = await CreelboxEngine.saveDiagnostics({summary})
				if (!res.ok) {
					return fail({code: 'unknown', message: res.message ?? 'Failed to save diagnostics'})
				}
				return ok({path: res.savedPath ?? 'Downloads/Creelbox'})
			}
		},
		updater: createNativeAndroidUpdater(window.appVersion),
		shell: {
			...baseApi.shell,
			openFolder: async (targetPath?: string) => {
				if (targetPath && /^(content|file):\/\//.test(targetPath)) {
					const res = await CreelboxEngine.openSavedUri({uri: targetPath})
					return ok({opened: res.opened})
				}
				const res = await CreelboxEngine.openDownloadsFolder({treeUri: safFolder?.treeUri})
				return ok({opened: res.opened})
			},
			openExternal: (url: string) => {
				const opened = window.open(url, '_blank', 'noopener,noreferrer') !== null
				return Promise.resolve(ok({opened}))
			}
		}
	}
}

export function installAndroidBridge(): void {
	document.documentElement.dataset.platform = 'android'

	installBrowserMock()

	window.platform = 'android'
	window.appVersion = typeof __CREELBOX_ANDROID_VERSION__ === 'string' ? __CREELBOX_ANDROID_VERSION__ : '1.0.0'
	window.runtimeInfo = {arch: 'arm64', osVersion: navigator.userAgent, installChannel: null, systemLanguage: navigator.language || 'en'}

	const baseApi = window.appApi
	const bridgedApi = isNativeAndroidEngineAvailable() ? createNativeAndroidOverrides(baseApi) : baseApi

	window.appApi = {
		...bridgedApi,
		events: {
			...bridgedApi.events,
			onOpenedLink: callback => {
				openedLinkListeners.add(callback)
				return () => {
					openedLinkListeners.delete(callback)
				}
			}
		},
		links: {
			rendererReady: () => {
				while (pendingIncomingUrls.length > 0) {
					const next = pendingIncomingUrls.shift()
					if (!next) continue
					for (const listener of openedLinkListeners) {
						listener(next)
					}
				}
				return Promise.resolve(ok(undefined))
			}
		},
		shell: {
			...bridgedApi.shell,
			openExternal: (url: string) => {
				const opened = window.open(url, '_blank', 'noopener,noreferrer') !== null
				return Promise.resolve(ok({opened}))
			}
		}
	}
}
