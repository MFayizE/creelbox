import {defaultAppSettings} from '@shared/constants.js'
import {fail, ok, type Result} from '@shared/result.js'
import {QUEUE_STATUS, STATUS_KEY} from '@shared/schemas.js'
import {admitAgainstLive, canApplyQueueActionToItem, isLiveQueueItem} from '@shared/queueActions.js'
import {isCollectionUrl} from '@shared/urlIntent.js'
import type {AppError, AppSettings, ProbeError, ProbeResult, QueueActionSkippedItem, QueueItem, QueueSchedulerEventPayload, QueueSnapshotPayload, QueueTransferEventPayload, QueueTransferSample} from '@shared/types.js'
import type {AppApi, SettingsPatch} from '@shared/api.js'
import {createNativeWarmUpOutput, createUnavailableExploreApi, type AndroidAppApi} from './androidAppApi.js'
import type {SharedIntentPayload} from './insetsPlugin.js'
import {CreelboxEngine, isNativeAndroidEngineAvailable, parseNativeProbeJson, type NativeDownloadProgressEvent, type NativeDownloadResult} from './androidEnginePlugin.js'
import {cookieFileIsGone, cookieFileOf, downloadRequest} from './downloadRequest.js'
import {acknowledgeResult, formatSizeMb, inferMimeTypeFromPath, isOtherRun, newRunId, parseFinishedDownload, readNativeDownloads, releaseDownloadService, rowAfterAppStop, rowAfterResult, rowWithProgress, type FinishedDownload} from './downloadResults.js'
import {noteEngineStart} from './engineUpdate.js'
import {classifyEngineError, messageOf, probeErrorFor} from './errorClassification.js'
import {IncomingLinks} from './incomingLinks.js'
import {currentNetworkBlock, watchNetwork} from './networkWatch.js'
import {rowsForPost} from './postRows.js'
import {heldByTimeLimit, heldForNetwork, heldForStorage, isHeldFor, nextPending, pausedByUser, released, withValidHold, type AndroidQueueRow} from './queueHolds.js'
import {flushPersistedQueue, onQueueSaveFailed, readPersistedQueue, savePersistedQueue, schedulePersistedQueue} from './queueStorage.js'
import {folderLabel, readPersistedSafFolder, savePersistedSafFolder, type PersistedSafFolder} from './savePreferences.js'
import {storageRefusal} from './storageAccess.js'
import {createNativeExploreApi, isNativeAndroidExploreAvailable} from './androidExplorePlugin.js'
import {createNativeAndroidUpdater} from './androidUpdater.js'

declare const __CREELBOX_ANDROID_VERSION__: string

const SETTINGS_STORAGE_KEY = 'creelbox:android:settings:v1'
const incomingLinks = new IncomingLinks()

/** Why nothing was picked although the user wanted to, by the reason the plugin gives. */
const PICK_FAILURES: ReadonlyMap<string, string> = new Map([
	['not_cookies', 'This is not a cookies.txt file. Nothing was changed.'],
	['no_picker', 'No app on this phone can show files.']
])
const pickFailure = (reason: string): AppError => ({code: 'unknown', message: PICK_FAILURES.get(reason) ?? 'Could not read this file. Try again or choose another one.'})

/** Why Android did not show a file, by the reason the plugin gives. */
const OPEN_FAILURES: ReadonlyMap<string, string> = new Map([
	['missing', 'This file is no longer there.'],
	['no_app', 'No app on this phone can open this file.']
])

export const dispatchIncomingAndroidUrl = (payload: SharedIntentPayload): void => incomingLinks.receive(payload)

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

function createNativeAndroidApi(): AndroidAppApi {
	const storedRows = readPersistedQueue()
	const queueItems: AndroidQueueRow[] = storedRows ?? []
	const queueItemById = new Map<string, AndroidQueueRow>(queueItems.map(item => [item.id, item]))
	const jobLogsById = new Map<string, string[]>()
	const appendJobLog = (jobId: string, line: string): void => {
		const list = jobLogsById.get(jobId) ?? []
		const ts = new Date().toLocaleTimeString([], {hour12: false})
		list.push(`[${ts}] ${line}`)
		if (list.length > 80) list.shift()
		jobLogsById.set(jobId, list)
	}
	let safFolder: PersistedSafFolder | null = readPersistedSafFolder()
	// The user pauses downloads, not the queue: a new pull starts even after "Pause all".
	let schedulerPause: 'time-limit' | null = null
	let activeItemId: string | null = null
	// Downloads of an earlier page that still run. Nothing else starts until they end.
	const adoptedRuns = new Map<string, string | undefined>()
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
	// Writing takes the whole list, so a command for many rows writes once, at its end.
	let writesLater = false
	const storeQueue = (): void => {
		if (!writesLater) savePersistedQueue(queueItems)
	}
	const changeMany = (change: () => void): void => {
		writesLater = true
		try {
			change()
		} finally {
			writesLater = false
			storeQueue()
		}
	}
	const setQueueItem = (row: AndroidQueueRow, immediatePersist = true): void => {
		const idx = queueItems.findIndex(i => i.id === row.id)
		if (idx < 0) return
		const nextItem = withValidHold(row)
		queueItems[idx] = nextItem
		queueItemById.set(nextItem.id, nextItem)
		if (immediatePersist) storeQueue()
		else schedulePersistedQueue(queueItems)
		emitUpdated(nextItem)
	}
	const removeQueueItem = (itemId: string): void => {
		const idx = queueItems.findIndex(i => i.id === itemId)
		if (idx < 0) return
		queueItems.splice(idx, 1)
		queueItemById.delete(itemId)
		storeQueue()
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

	// Listen to real Chaquopy yt-dlp download progress ticks
	void CreelboxEngine.addListener('downloadProgress', (evt: NativeDownloadProgressEvent) => {
		const current = queueItemById.get(evt.jobId)
		if (!current || current.status !== QUEUE_STATUS.running || isOtherRun(current, evt.runId)) return
		const isSaving = evt.status === 'saving'
		if (evt.title && evt.title.trim().length > 0) appendJobLog(evt.jobId, `Metadata: ${evt.title.trim()}`)
		if (isSaving) appendJobLog(evt.jobId, 'Merging HD tracks & writing to storage…')
		setQueueItem(rowWithProgress(current, evt), false)
		if (evt.speedBps && evt.speedBps > 0 && !isSaving) {
			activeTransfer[evt.jobId] = {speedBps: evt.speedBps, etaSeconds: typeof evt.etaSeconds === 'number' ? evt.etaSeconds : undefined}
		} else {
			delete activeTransfer[evt.jobId]
		}
		emitTransfer()
	})

	const setSchedulerPause = (pause: typeof schedulerPause): void => {
		schedulerPause = pause
		for (const listener of schedulerListeners) listener({paused: pause !== null})
	}
	const pauseForTimeLimit = (): void => {
		if (schedulerPause === null) setSchedulerPause('time-limit')
	}
	// Whoever asks for a download is back in the app, where Android's limit starts anew.
	const liftTimeLimit = (): void => {
		if (schedulerPause !== 'time-limit') return
		setSchedulerPause(null)
		for (const row of queueItems.filter(i => isHeldFor(i, 'time-limit'))) setQueueItem(pausedByUser(row))
	}

	void CreelboxEngine.addListener('fgsTimeout', () => {
		pauseForTimeLimit()
		for (const row of queueItems.filter(i => i.status === QUEUE_STATUS.running)) setQueueItem(heldByTimeLimit(row))
	})

	void CreelboxEngine.addListener('fgsRefused', ({message}) => {
		if (activeItemId !== null) appendJobLog(activeItemId, `Android refused the download service, so it may stop this download in the background: ${message}`)
	})

	// Stops the row's last run. Without `keepPartial`, what it had downloaded goes too, even if it ended long ago.
	const stopRun = (row: QueueItem, keepPartial = false): void => {
		if (row.lastJobId) void CreelboxEngine.cancelJob({jobId: row.id, runId: row.lastJobId, keepPartial})
	}
	const holdForNetwork = (detail: string): void => {
		const changed: AndroidQueueRow[] = []
		for (let i = 0; i < queueItems.length; i += 1) {
			const row = queueItems[i]
			if (!row) continue
			if (row.status === QUEUE_STATUS.running) stopRun(row, true)
			if (row.status === QUEUE_STATUS.running || row.status === QUEUE_STATUS.pending || (isHeldFor(row, 'network') && row.progressDetail !== detail)) {
				const next = withValidHold(heldForNetwork(row, detail))
				queueItems[i] = next
				queueItemById.set(next.id, next)
				changed.push(next)
			}
		}
		if (changed.length === 0) return
		savePersistedQueue(queueItems)
		for (const next of changed) emitUpdated(next)
	}
	const releaseHeld = (reason: 'network' | 'storage'): void => {
		const changed: AndroidQueueRow[] = []
		for (let i = 0; i < queueItems.length; i += 1) {
			const row = queueItems[i]
			if (!row || !isHeldFor(row, reason)) continue
			const next = withValidHold(released(row))
			queueItems[i] = next
			queueItemById.set(next.id, next)
			changed.push(next)
		}
		if (changed.length === 0) return
		savePersistedQueue(queueItems)
		for (const next of changed) emitUpdated(next)
	}
	const checkNetwork = watchNetwork(block => {
		if (block !== null) {
			holdForNetwork(block)
			return
		}
		releaseHeld('network')
		maybeStartNext()
	})

	const outputLabel = (): string => safFolder?.displayName ?? 'Downloads/Creelbox'

	// Stores how a run ended. Of an older run only the stored result is dropped: the row has moved on.
	const takeResult = async (result: FinishedDownload): Promise<void> => {
		const row = queueItemById.get(result.jobId)
		if (!row || !isOtherRun(row, result.runId)) {
			// While there is a page, `fgsTimeout` has said so before, and the user may have moved on since.
			if (result.code === 'timeout' && row?.status === QUEUE_STATUS.running) pauseForTimeLimit()
			// Anything but running means the user stopped this row while the post was read.
			if (result.code === 'multi_item') {
				if (row?.status === QUEUE_STATUS.running) expandPost(row, result)
			} else {
				const next = rowAfterResult(row, result, folderLabel(outputLabel(), row?.subfolder))
				if (next && result.ok) appendJobLog(next.id, `Saved ${next.artifacts[0]?.fileName} (${formatSizeMb(result.fileSize) || 'complete'}) -> ${next.outputDir}`)
				if (next?.status === QUEUE_STATUS.error && next.error?.kind === 'network' && row) {
					const block = await currentNetworkBlock()
					const latest = queueItemById.get(result.jobId)
					if (block !== null && latest && !isOtherRun(latest, result.runId) && latest.status === QUEUE_STATUS.running) {
						setQueueItem(heldForNetwork({...latest, error: null, finishedAt: null}, block))
					} else if (latest && !isOtherRun(latest, result.runId) && latest.status === QUEUE_STATUS.running) {
						setQueueItem(next)
					}
				} else if (next) {
					setQueueItem(next)
				}
			}
		}
		// The native copy is the only one until the queue is stored. Without a row the user removed it, unless the stored rows could not be read.
		if ((row || storedRows) && flushPersistedQueue()) void acknowledgeResult(result)
	}

	let reconciled = false
	// The page may have been gone while downloads went on: catch up before anything starts.
	const catchUp = async (): Promise<void> => {
		const {activeRuns, results} = await readNativeDownloads()
		if (queueItems.some(row => isHeldFor(row, 'time-limit'))) pauseForTimeLimit()
		for (const result of results) await takeResult(result)
		for (const {jobId, runId} of activeRuns) if (!results.some(result => result.jobId === jobId && result.runId === runId)) adoptedRuns.set(jobId, runId)
		activeItemId = [...adoptedRuns.keys()][0] ?? null
		for (const row of queueItems.filter(i => i.status === QUEUE_STATUS.running && !adoptedRuns.has(i.id))) setQueueItem(rowAfterAppStop(row))
		reconciled = true
		holdsDownloadService = true
		maybeStartNext()
		// The connection these rows waited for may have come back while the app was closed.
		if (queueItems.some(row => isHeldFor(row, 'network'))) void checkNetwork()
	}
	// Listens before it asks, so that no end falls in between.
	void CreelboxEngine.addListener('downloadFinished', event => {
		const result = parseFinishedDownload(event)
		// The event can arrive before the answer that names its job.
		void caughtUp.then(() => {
			// A download this page started settles where it was started.
			if (!result || !adoptedRuns.has(result.jobId) || adoptedRuns.get(result.jobId) !== result.runId) return
			adoptedRuns.delete(result.jobId)
			delete activeTransfer[result.jobId]
			emitTransfer()
			activeItemId = [...adoptedRuns.keys()][0] ?? null
			void takeResult(result).then(() => {
				maybeStartNext()
			})
		})
	})
	const caughtUp = catchUp()

	const letServiceGo = (): void => {
		if (!holdsDownloadService) return
		holdsDownloadService = false
		void releaseDownloadService()
	}

	const maybeStartNext = (): void => {
		if (!reconciled || activeItemId !== null) return
		const next = schedulerPause !== null ? undefined : nextPending(queueItems)
		if (!next) {
			letServiceGo()
			return
		}
		activeItemId = next.id
		void runNativeDownload(next)
	}

	const runNativeDownload = async (item: QueueItem): Promise<void> => {
		// A row left from the last start can be first, before the settings are read.
		await getAndroidSettings()
		const block = await currentNetworkBlock()
		if (block !== null) {
			holdForNetwork(block)
			activeItemId = null
			letServiceGo()
			return
		}

		const refusal = await storageRefusal(safFolder?.treeUri)
		// The user may have paused, cancelled or removed the row while Android was asking.
		const current = queueItemById.get(item.id)
		if (refusal !== null || current?.status !== QUEUE_STATUS.pending) {
			// Every waiting row needs the same access: hold them all, not ask again for each.
			if (refusal !== null) for (const row of queueItems.filter(i => i.status === QUEUE_STATUS.pending)) setQueueItem(heldForStorage(row, refusal))
			activeItemId = null
			maybeStartNext()
			return
		}
		releaseHeld('storage')

		const runId = newRunId()
		setQueueItem({...current, status: QUEUE_STATUS.running, lastJobId: runId, progressPercent: 0, progressDetail: 'Starting yt-dlp…', lastStatus: {key: STATUS_KEY.startingYtdlp}, error: null})

		try {
			if (!notifPrompted) {
				notifPrompted = true
				void CreelboxEngine.requestNotificationPermission()
			}
			holdsDownloadService = true
			const res = await CreelboxEngine.startDownload(downloadRequest(current, {runId, treeUri: safFolder?.treeUri, cookieFile: cookieFileOf(cachedSettings)}))
			await takeResult({...res, jobId: item.id, runId, finishedAt: Date.now()})
		} catch (error) {
			const latest = queueItemById.get(item.id)
			if (latest?.status === QUEUE_STATUS.running && latest.lastJobId === runId) {
				setQueueItem({...latest, status: QUEUE_STATUS.error, progressDetail: null, finishedAt: new Date().toISOString(), error: classifyEngineError(messageOf(error))})
			}
		} finally {
			delete activeTransfer[item.id]
			emitTransfer()
			activeItemId = null
			maybeStartNext()
		}
	}

	const probeNative = async (input: Parameters<AppApi['downloads']['probe']>[0]): Promise<Result<ProbeResult, ProbeError>> => {
		const jobId = input.ownerKey ?? `probe-${Date.now()}`
		activeProbeJobId = jobId
		try {
			const raw = await CreelboxEngine.probe({url: input.url, playlistMode: input.playlistMode ?? 'auto', jobId, cookieFile: cookieFileOf(cachedSettings)})
			const parsed = parseNativeProbeJson(raw.json, input.url)
			return parsed.ok ? ok(parsed.data) : fail(probeErrorFor(parsed.code, parsed.message))
		} catch (error) {
			return fail(probeErrorFor('unknown', messageOf(error)))
		} finally {
			if (activeProbeJobId === jobId) activeProbeJobId = null
		}
	}

	let cachedSettings: AppSettings | null = null
	const getAndroidSettings = async (): Promise<Result<AppSettings>> => {
		if (cachedSettings) return ok(cachedSettings)
		const defaults = defaultAppSettings('Downloads/Creelbox')
		const persisted = readPersistedSettings()
		const persistedDir = persisted?.common?.defaultOutputDir
		const defaultDir = safFolder?.displayName ?? (persistedDir && persistedDir.length > 0 ? persistedDir : 'Downloads/Creelbox')
		const common = {...defaults.common, ...(persisted?.common ?? {}), defaultOutputDir: defaultDir}
		cachedSettings = {...defaults, common: (await cookieFileIsGone(common)) ? {...common, cookiesMode: 'off', cookiesPath: ''} : common, playlist: {...defaults.playlist, ...(persisted?.playlist ?? {})}, profiles: {...defaults.profiles, ...(persisted?.profiles ?? {})}}
		return ok(cachedSettings)
	}
	void getAndroidSettings()

	const updateAndroidSettings = async (patch: SettingsPatch): Promise<Result<AppSettings>> => {
		const cur = await getAndroidSettings()
		if (!cur.ok) return cur
		cachedSettings = {...cur.data, common: patch.common ? {...cur.data.common, ...patch.common} : cur.data.common, playlist: patch.playlist ? {...cur.data.playlist, ...patch.playlist} : cur.data.playlist, profiles: patch.profiles ? {...cur.data.profiles, ...patch.profiles} : cur.data.profiles}
		savePersistedSettings(cachedSettings)
		return ok(cachedSettings)
	}

	const pauseRow = (row: AndroidQueueRow): boolean => {
		if (row.status === QUEUE_STATUS.running) stopRun(row, true)
		else if (row.status !== QUEUE_STATUS.pending && !isHeldFor(row, 'network')) return false
		setQueueItem(pausedByUser(row))
		return true
	}
	const cancelRow = (row: AndroidQueueRow): void => {
		const wasTimeLimitHeld = isHeldFor(row, 'time-limit')
		if (isPlaceholder(row)) {
			void CreelboxEngine.cancelJob({jobId: row.id})
			removeQueueItem(row.id)
			return
		}
		stopRun(row)
		setQueueItem({...row, status: QUEUE_STATUS.cancelled, progressDetail: null, finishedAt: new Date().toISOString()})
		if (wasTimeLimitHeld) {
			liftTimeLimit()
			maybeStartNext()
		}
	}

	const queueCmd: AppApi['queue']['cmd'] = {
		add: toAdd => {
			const collection = toAdd.find(item => item.job.kind !== 'unresolved' && isCollectionUrl(item.url))
			if (collection) return Promise.resolve(fail({code: 'validation', message: `Collection links must be checked as a list first: ${collection.url}`}))
			const admission = admitAgainstLive(toAdd, queueItems)
			if (!admission.ok) return Promise.resolve(fail({code: 'conflict', message: `Already queued: ${admission.duplicate.url}`}))
			const items = admission.admitted
			const atIdx = queueItems.length
			queueItems.push(...items)
			for (const item of items) queueItemById.set(item.id, item)
			savePersistedQueue(queueItems)
			for (const listener of addedListeners) listener({items, atIdx})
			liftTimeLimit()
			maybeStartNext()
			return Promise.resolve(ok({ids: items.map(i => i.id), skippedAlreadyQueued: admission.skippedAlreadyQueued}))
		},
		getSnapshot: () => Promise.resolve(ok({items: [...queueItems], schedulerPaused: schedulerPause !== null})),
		start: ({itemId}) => {
			const item = queueItemById.get(itemId)
			if (item && item.status !== QUEUE_STATUS.done && item.status !== QUEUE_STATUS.cancelled) {
				liftTimeLimit()
				setQueueItem(released(item))
				maybeStartNext()
			}
			return Promise.resolve(ok(undefined))
		},
		pause: ({itemId}) => {
			const item = queueItemById.get(itemId)
			if (item) pauseRow(item)
			return Promise.resolve(ok(undefined))
		},
		resume: ({itemId}) => {
			const item = queueItemById.get(itemId)
			if (item?.status === QUEUE_STATUS.pausedActive || item?.status === QUEUE_STATUS.pausedHeld) {
				liftTimeLimit()
				setQueueItem(released(item))
				maybeStartNext()
			}
			return Promise.resolve(ok(undefined))
		},
		cancel: ({itemId}) => {
			// Of all rows only those that still wait or run: what is saved, or has failed, stays as it is.
			const targets = itemId === null ? queueItems.filter(isLiveQueueItem) : [queueItemById.get(itemId)].filter((x): x is QueueItem => x !== undefined)
			changeMany(() => {
				for (const target of targets) cancelRow(target)
			})
			if (itemId === null && schedulerPause !== null) setSchedulerPause(null)
			return Promise.resolve(ok(undefined))
		},
		retry: ({itemId}) => {
			const item = queueItemById.get(itemId)
			if (item) {
				liftTimeLimit()
				setQueueItem({...released(item), progressPercent: 0})
				maybeStartNext()
			}
			return Promise.resolve(ok(undefined))
		},
		clearCompleted: () => {
			changeMany(() => {
				for (const item of [...queueItems]) if (item.status === QUEUE_STATUS.done) removeQueueItem(item.id)
			})
			return Promise.resolve(ok(undefined))
		},
		remove: ({itemId}) => {
			const item = queueItemById.get(itemId)
			if (item) stopRun(item)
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
			changeMany(() => {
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
					if (action === 'pause') pauseRow(item)
					else if (action === 'resume') {
						liftTimeLimit()
						setQueueItem(released(item))
					} else if (action === 'retry') {
						liftTimeLimit()
						setQueueItem({...released(item), progressPercent: 0})
					} else if (action === 'cancel') cancelRow(item)
					else if (action === 'remove') {
						stopRun(item)
						removeQueueItem(itemId)
					}
					appliedIds.push(itemId)
				}
			})
			maybeStartNext()
			return Promise.resolve(ok({action, appliedIds, skipped}))
		},
		pauseAll: () => {
			const done: string[] = []
			changeMany(() => done.push(...queueItems.filter(pauseRow).map(row => row.id)))
			return Promise.resolve(ok({scheduler: schedulerPause === null ? ('running' as const) : ('paused' as const), done, failed: []}))
		},
		resumeAll: () => {
			setSchedulerPause(null)
			const done: string[] = []
			changeMany(() => {
				for (const item of queueItems) {
					if (item.status === QUEUE_STATUS.pausedActive || item.status === QUEUE_STATUS.pausedHeld) {
						setQueueItem(released(item))
						done.push(item.id)
					}
				}
			})
			maybeStartNext()
			return Promise.resolve(ok({scheduler: 'running' as const, done, failed: []}))
		},
		getLog: input => Promise.resolve(ok(jobLogsById.get(input.itemId) ?? ['No live log entries for this job yet.'])),
		changeOutputTarget: () => Promise.resolve(ok({outputDir: 'Downloads/Creelbox', items: [], skipped: []}))
	}

	return {
		app: {
			warmUp: async () => {
				try {
					const info = await CreelboxEngine.warmUp()
					noteEngineStart(info)
					return ok(createNativeWarmUpOutput(info.ytDlpVersion))
				} catch (error) {
					return fail({code: 'unknown', message: messageOf(error)})
				}
			}
		},
		downloads: {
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
				if (jobId) void CreelboxEngine.cancelJob({jobId, runId: queueItemById.get(jobId)?.lastJobId})
				return Promise.resolve(ok({cancelled: Boolean(jobId)}))
			}
		},
		settings: {get: getAndroidSettings, update: updateAndroidSettings},
		explore: isNativeAndroidExploreAvailable() ? createNativeExploreApi() : createUnavailableExploreApi(),
		events: {onOpenedLink: callback => incomingLinks.listen(callback)},
		links: {
			rendererReady: () => {
				incomingLinks.flush()
				return Promise.resolve(ok(undefined))
			}
		},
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
				},
				onSaveFailed: onQueueSaveFailed
			}
		},
		dialog: {
			chooseFolder: async () => {
				const picked = await CreelboxEngine.chooseFolder()
				if (picked.reason) return fail(pickFailure(picked.reason))
				if (picked.cancelled || !picked.treeUri) {
					return ok({path: null})
				}
				const trimmedName = picked.displayName?.trim()
				const displayName = trimmedName && trimmedName.length > 0 ? trimmedName : 'Selected Folder'
				safFolder = {treeUri: picked.treeUri, displayName}
				savePersistedSafFolder(safFolder)
				releaseHeld('storage')
				maybeStartNext()
				return ok({path: displayName})
			},
			chooseFile: async () => {
				const picked = await CreelboxEngine.chooseFile()
				if (picked.reason) return fail(pickFailure(picked.reason))
				return ok({path: picked.path ?? null})
			}
		},
		logs: {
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
			openFolder: async (targetPath?: string) => {
				if (targetPath && /^(content|file):\/\//.test(targetPath)) {
					const res = await CreelboxEngine.openSavedUri({uri: targetPath, mimeType: inferMimeTypeFromPath(targetPath)})
					return res.opened ? ok({opened: true}) : fail({code: 'unknown', message: OPEN_FAILURES.get(res.reason ?? '') ?? 'Creelbox could not open this file.'})
				}
				const res = await CreelboxEngine.openDownloadsFolder({treeUri: safFolder?.treeUri})
				return res.opened ? ok({opened: true}) : fail({code: 'unknown', message: 'Creelbox could not open the folder. Look for it in your file manager.'})
			},
			openExternal: (url: string) => {
				const opened = window.open(url, '_blank', 'noopener,noreferrer') !== null
				return Promise.resolve(ok({opened}))
			}
		}
	}
}

export function installAndroidBridge(): () => void {
	if (!isNativeAndroidEngineAvailable()) {
		throw new Error('Creelbox native engine plugin (CreelboxEngine) is unavailable on this device.')
	}

	const prevPlatformAttr = document.documentElement.dataset.platform
	const prevPlatform = window.platform
	const prevAppVersion = window.appVersion
	const prevRuntimeInfo = window.runtimeInfo
	const prevAppApi = window.appApi

	document.documentElement.dataset.platform = 'android'
	window.platform = 'android'
	window.appVersion = typeof __CREELBOX_ANDROID_VERSION__ === 'string' ? __CREELBOX_ANDROID_VERSION__ : '1.0.0'
	window.runtimeInfo = {arch: 'arm64', osVersion: navigator.userAgent, installChannel: null, systemLanguage: navigator.language || 'en'}

	window.appApi = createNativeAndroidApi() as unknown as AppApi

	return () => {
		if (prevPlatformAttr === undefined) delete document.documentElement.dataset.platform
		else document.documentElement.dataset.platform = prevPlatformAttr
		window.platform = prevPlatform
		window.appVersion = prevAppVersion
		window.runtimeInfo = prevRuntimeInfo
		window.appApi = prevAppApi
	}
}
