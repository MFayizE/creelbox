// QueueService — authoritative queue-of-record on main.
// Mutations flow through commit() -> apply -> persist -> emit -> schedule.
// Adjacent concerns live in ./download/.

import {EventEmitter} from 'node:events'
import log from 'electron-log/main.js'
import {fail, ok, type Result} from '@shared/result.js'
import {createAppError} from '@main/utils/errorFactory.js'
import {nowIso} from '@main/utils/clock.js'
import type {IntakeOrigin} from '@shared/intake/intakeSchemas.js'
import {QUEUE_STATUS, type JobAuth, type QueueChoice, type QueueLane} from '@shared/schemas.js'
import {transition, illegalTransition, type QueueEvent} from '@shared/queueTransition.js'
import {MAX_CONCURRENT_DOWNLOADS, NORMAL_LANE_CAP, PRIORITY_LANE_HEADROOM} from '@shared/constants.js'
import {QueueCircuitBreaker} from './download/QueueCircuitBreaker.js'
import {InterJobSleep} from './download/InterJobSleep.js'
import {QueueAutoRemove} from './download/QueueAutoRemove.js'
import {QueueAutoRetry} from './download/QueueAutoRetry.js'
import {QueuePlaylistM3u} from './download/QueuePlaylistM3u.js'
import {admitAgainstLiveQueue, findInadmissibleQueueItem} from './download/queueAdmission.js'
import {findDuplicateLiveRowForRetry, removeClearable, type ClearScope} from './download/queueClearAndRetry.js'
import {QueueUndoStore, restoreUndoEntries, type UndoRemovalResult} from './download/QueueUndoStore.js'
import {QueuePersistScheduler} from './download/QueuePersistScheduler.js'
import {QueueProbeLifecycle, type ProbeAnswer} from './download/QueueProbeLifecycle.js'
import {pauseEach} from './download/queuePauseEach.js'
import {queueForNextLaunch, suspendQueueForExit} from './download/queueSuspendForExit.js'
import {QueueSchedulerPause} from './download/QueueSchedulerPause.js'
import {QueueTitleBackfill, type QueueTitleBackfillDeps} from './download/queueTitleBackfill.js'
import {ingestQueueArtifactEvent} from './download/queueTitleArtifact.js'
import {checkQueueArtifactsOnDisk} from './download/queueArtifactDiskCheck.js'
import {describeMutation, isProgressOnlyMutation, statusSummary, type Mutation} from './download/queueMutation.js'
import type {ProgressEvent, QueueArtifactEvent, QueueItem, QueueOutputTargetChangeResult, QueueSchedulerCommandFailure, QueueSchedulerCommandResult, QueueSelectionAction, QueueSelectionCommandResult, QueueSnapshotPayload, StatusEvent, LocalizedError} from '@shared/types.js'

import type {QueueStore} from '@main/stores/QueueStore.js'
import type {PlaylistManifestStore} from '@main/stores/PlaylistManifestStore.js'
import type {PlaylistManifest} from '@shared/playlistManifest.js'
import type {DownloadService} from './DownloadService.js'
import {QueueResumeLifecycle} from './download/QueueResumeLifecycle.js'
import {FinalArtifactTargets} from './finalArtifactTargets.js'
import type {ProbeInfoJsonCache} from './ProbeInfoJsonCache.js'
import {changeQueueOutputTarget} from './queueOutputTargetMove.js'
import {QueueArtifactCleanup} from './download/queueArtifactCleanup.js'
import {commitPhaseStatus} from './download/queuePhaseStatus.js'
import {QueueProgressCoalescer} from './download/QueueProgressCoalescer.js'
import {QueueJobProgress} from './download/QueueJobProgress.js'
import {QueueSiteHold, type QueueSiteGate, type QueueStartIdentitySource} from './download/QueueSiteHold.js'
import {QueueItemIndex} from './download/QueueItemIndex.js'
import {QueueSaveWarning} from './download/QueueSaveWarning.js'
import {QueueScheduleLog} from './download/QueueScheduleLog.js'
import {countQueueSlots} from './download/queueSlots.js'
import {spawnQueueJob} from './download/queueJobSpawn.js'
import {applyQueueSelectionAction} from './queueSelectionActionApply.js'

const logger = log.scope('queue')

// `paused-active` and `paused-held` are distinct states; see QueueService.pause.
export class QueueService extends EventEmitter {
	private items: QueueItem[] = []
	private readonly itemIndex = new QueueItemIndex()
	// Rows whose start is still awaited; see queueSlots for what each counts.
	private readonly spawning = new Set<string>()
	// Earliest time the next normal-lane spawn is allowed.
	private readonly sleep = new InterJobSleep()
	// Holds waiting rows while starting them can only fail.
	private readonly breaker = new QueueCircuitBreaker({wake: () => this.recomputeSchedule(), notify: reason => this.emit('starts-held', {reason}), isLive: itemId => this.spawning.has(itemId) || this.findItem(itemId)?.status === QUEUE_STATUS.running})
	setOnlineCheck(isOnline: () => boolean): void {
		this.breaker.isOnline = isOnline
	}
	private readonly scheduler = new QueueSchedulerPause(paused => this.emit('scheduler', {paused}))
	private readonly exitRequeued = new Set<string>()
	private readonly jobProgress = new QueueJobProgress()
	private readonly scheduleLog = new QueueScheduleLog()
	private readonly saveWarning = new QueueSaveWarning(() => this.emit('save-failed'))
	private readonly progress = new QueueProgressCoalescer(item => this.emit('updated', {item}), 100)
	// Nesting counter: persist/recompute wait until the outermost bulk command exits.
	private bulkDepth = 0
	private readonly finalArtifactTargets = new FinalArtifactTargets()
	// Owns the automatic-retry budget and timers.
	private readonly autoRetry = new QueueAutoRetry({
		findItem: itemId => this.findItem(itemId),
		patch: (itemId, reason, patcher) => this.commit({kind: 'patch', itemId, reason, patcher}),
		retryReset: itemId => this.commit({kind: 'event', itemId, evt: {kind: 'retry-reset'}}),
		cooldownRemainingMs: item => this.siteHold.cooldownRemainingMs(item, Date.now())
	})
	// Takes a finished download out of the list after a short delay, when on.
	private readonly autoRemove = new QueueAutoRemove({findItem: itemId => this.findItem(itemId), remove: itemId => this.remove(itemId, 'autoRemoved')})
	private readonly undoStore = new QueueUndoStore()
	private readonly persistScheduler = new QueuePersistScheduler(() =>
		this.saveQueue().then(
			() => true,
			err => {
				this.saveWarning.raise(err)
				return false
			}
		)
	)
	private probeAbortHook: (itemId: string) => void = () => undefined
	private readonly probeLifecycle = new QueueProbeLifecycle({
		items: () => this.items,
		patch: (itemId, reason, patcher) => this.commit({kind: 'patch', itemId, reason, patcher}),
		commitEvent: (itemId, evt) => this.commit({kind: 'event', itemId, evt}),
		abortProbe: itemId => this.probeAbortHook(itemId),
		commitRemove: (itemId, reason) => this.commit({kind: 'remove', itemId, reason}),
		commitAdd: items => this.commit({kind: 'add', items}),
		rowsPerIntake: origin => this.intakeAdmission(origin)
	})
	private intakeAdmission: (origin: IntakeOrigin) => number | null = () => null
	onProbeAbort(hook: (itemId: string) => void): void {
		this.probeAbortHook = hook
	}
	onIntakeAdmission(limit: (origin: IntakeOrigin) => number | null): void {
		this.intakeAdmission = limit
	}

	// Deferred title-backfill probe, wired at the composition root.
	private titleProbe: QueueTitleBackfillDeps['probeTitle'] = () => Promise.resolve({kind: 'none'})
	private readonly titleBackfill = new QueueTitleBackfill({items: () => this.items, patch: (itemId, reason, patcher) => this.commit({kind: 'patch', itemId, reason, patcher}), probeTitle: (url, admit) => this.titleProbe(url, admit)})
	setTitleBackfillProbe(probe: QueueTitleBackfillDeps['probeTitle']): void {
		this.titleProbe = probe
	}

	// Assigned in the constructor: a field initializer cannot safely read `this.playlist`.
	private readonly playlistM3u: QueuePlaylistM3u
	// Holds starts while an item's site is rate-limiting this connection.
	private readonly siteHold: QueueSiteHold

	constructor(
		private readonly queueStore: Pick<QueueStore, 'load' | 'save'>,
		private readonly downloadService: DownloadService,
		private normalCap = NORMAL_LANE_CAP,
		private maxConcurrent = MAX_CONCURRENT_DOWNLOADS,
		private readonly playlist?: {manifestStore: PlaylistManifestStore; writeM3u: (manifest: PlaylistManifest) => Promise<void>},
		private readonly probeInfoJsonCache?: ProbeInfoJsonCache,
		launchGate?: QueueSiteGate,
		startIdentities?: QueueStartIdentitySource
	) {
		super()
		this.siteHold = new QueueSiteHold(launchGate, startIdentities)
		this.siteHold.onChange(() => this.recomputeSchedule())
		this.artifactCleanup = new QueueArtifactCleanup(probeInfoJsonCache)
		this.playlistM3u = new QueuePlaylistM3u(this.playlist)
		this.downloadService.on('status', (event: StatusEvent) => this.consumeStatusEvent(event))
		this.downloadService.setPersistBarrier?.(() => this.persistScheduler.flush())
		this.downloadService.on('progress', (event: ProgressEvent) => this.consumeProgressEvent(event))
		this.downloadService.on('artifact', (event: QueueArtifactEvent) => this.consumeArtifactEvent(event))
		this.downloadService.on('tempDir', (event: {jobId: string; tempDir: string}) => {
			const item = this.findByJobId(event.jobId)
			if (item && item.tempDir !== event.tempDir) this.commit({kind: 'patch', itemId: item.id, reason: 'tempDir', patcher: prev => ({...prev, tempDir: event.tempDir})})
		})
	}

	async init(): Promise<void> {
		const result = await this.queueStore.load()
		if (!result.ok) {
			logger.error('Queue load failed — starting empty', {error: result.error.message})
			this.items = []
			this.itemIndex.rebuild(this.items)
			return
		}
		this.items = result.data.items
		this.itemIndex.rebuild(this.items)
		// Direct assignment: bridge not attached yet — the renderer hydrates the flag from the boot snapshot.
		this.scheduler.restore(result.data.schedulerPaused)
		logger.info('Queue loaded', {count: this.items.length, schedulerPaused: this.scheduler.paused})
		this.probeLifecycle.promoteStaleProbes(this.items)
		this.autoRetry.rearmPersisted(this.items)
		void checkQueueArtifactsOnDisk(this.items)
			.then(patches => this.inBulk(() => patches.forEach(({itemId, patcher}) => this.commit({kind: 'patch', itemId, reason: 'artifact:disk-check', patcher}))))
			.catch(err => logger.warn('artifact disk check failed', {error: err instanceof Error ? err.message : String(err)}))
		// Boot-time spawn pass; skipped if the user quit with the queue paused.
		this.recomputeSchedule()
	}

	snapshot(): QueueItem[] {
		return [...this.items]
	}

	// For both the getSnapshot IPC handler and the bridge's attach-time event.
	snapshotPayload(): QueueSnapshotPayload {
		return {items: this.snapshot(), schedulerPaused: this.scheduler.paused}
	}

	// Probe-stage commands for a placeholder row, whose probe the renderer runs. See QueueProbeLifecycle.
	probeFailed(itemId: string, error: LocalizedError, auth?: JobAuth): Result<void> {
		return this.probeLifecycle.probeFailed(itemId, error, auth)
	}

	needsChoice(itemId: string, choice: QueueChoice, title: string): Result<void> {
		return this.probeLifecycle.needsChoice(itemId, choice, title)
	}

	reprobe(itemId: string, answer?: ProbeAnswer): Result<void> {
		return this.probeLifecycle.reprobe(itemId, answer)
	}

	clearListOffer(itemId: string): Result<void> {
		return this.probeLifecycle.clearListOffer(itemId)
	}

	// commands ---------------------------------------------------------------

	add(toAdd: QueueItem[]): Result<{ids: string[]; skippedAlreadyQueued: number}> {
		if (toAdd.length === 0) return ok({ids: [], skippedAlreadyQueued: 0})
		const rejected = findInadmissibleQueueItem(toAdd)
		if (rejected) return fail(createAppError('validation', rejected.message))
		const admission = admitAgainstLiveQueue(toAdd, this.items)
		if (!admission.ok) return admission
		const {admitted, skippedAlreadyQueued} = admission.data
		this.commit({kind: 'add', items: admitted})
		return ok({ids: admitted.map(i => i.id), skippedAlreadyQueued})
	}

	// Probe-stage swap: remove + add commit back-to-back inside one bulk scope,
	// so the swap persists once and schedules once.
	replaceProbing(itemId: string, items: QueueItem[]): Promise<Result<{ids: string[]; skippedAlreadyQueued: number}>> {
		return this.inBulk(() => this.probeLifecycle.replaceProbing(itemId, items))
	}

	// Explicit-start IPC entry point; the scheduler starts pending items by itself.
	async start(itemId: string): Promise<Result<void>> {
		const item = this.findItem(itemId)
		if (!item) return fail(createAppError('validation', `queue item ${itemId} not found`))
		if (item.status !== QUEUE_STATUS.pending) {
			return fail(createAppError('validation', `cannot start item in status ${item.status}`))
		}
		if (this.spawning.has(itemId)) return ok(undefined)
		return this.spawnViaStart(itemId, undefined)
	}

	async pause(itemId: string): Promise<Result<void>> {
		const item = this.findItem(itemId)
		if (!item) return fail(createAppError('validation', `queue item ${itemId} not found`))

		if (item.status === QUEUE_STATUS.pending) {
			// A row Resume All left waiting for a slot still has its job parked: it
			// goes back to paused-active, so a resume continues that job.
			if (item.lastJobId && !this.spawning.has(itemId)) this.commit({kind: 'patch', itemId, reason: 'pause:parkedPending', patcher: prev => ({...prev, status: QUEUE_STATUS.pausedActive})})
			else this.commit({kind: 'event', itemId, evt: {kind: 'paused-held'}})
			return ok(undefined)
		}

		if (item.status !== QUEUE_STATUS.running) {
			return fail(createAppError('validation', `cannot pause item in status ${item.status}`))
		}
		if (!item.lastJobId) return fail(createAppError('validation', 'item has no lastJobId'))

		const pauseResult = await this.downloadService.pause(item.lastJobId)
		if (!pauseResult.ok) return fail(pauseResult.error)
		if (!pauseResult.data.paused) return ok(undefined)

		this.commit({kind: 'event', itemId, evt: {kind: 'paused-active', tempDir: pauseResult.data.tempDir}})
		return ok(undefined)
	}

	// Reports each running or starting item it paused and each one it could not.
	async pauseAll(): Promise<QueueSchedulerCommandResult> {
		// Flip the pause flag FIRST so per-item commits below can't re-trigger an
		// auto-spawn of the next pending item (the "pause all → next one starts" bug).
		this.scheduler.set(true)
		this.sleep.clear()
		// A row still starting (binary setup, probe cache) is pending until its start
		// returns; pausing it holds the row, and the spawn parks the job it started.
		const active = this.activeItemIds()
		logger.info('pauseAll', {activeCount: active.length, total: this.items.length, snapshot: this.statusSummary()})
		const {done, failed} = await this.inBulk(() => pauseEach(active, {pause: itemId => this.pause(itemId), statusOf: itemId => this.findItem(itemId)?.status}))
		logger.info('pauseAll done', {snapshot: this.statusSummary()})
		return this.schedulerCommandResult(done, failed)
	}

	// Counterpart to pauseAll: every paused row goes back to pending, with its
	// resume context, and recomputeSchedule starts them. Never `resume(id)` per
	// item: that path bypasses the normal lane's cap.
	async resumeAll(): Promise<QueueSchedulerCommandResult> {
		this.breaker.reset()
		this.scheduler.set(false)
		const held = this.items.filter(i => i.status === QUEUE_STATUS.pausedHeld)
		const pausedActive = this.items.filter(i => i.status === QUEUE_STATUS.pausedActive)
		logger.info('resumeAll', {heldCount: held.length, pausedActiveCount: pausedActive.length, snapshot: this.statusSummary()})
		await this.inBulk(() => {
			for (const item of held) this.resumeHeld(item)
			for (const item of pausedActive) {
				this.commit({kind: 'patch', itemId: item.id, reason: 'resumeAll:queueResume', patcher: prev => ({...prev, status: QUEUE_STATUS.pending, progressDetail: null})})
			}
		})
		logger.info('resumeAll done', {snapshot: this.statusSummary()})
		// Moving a row back to pending cannot fail, so nothing lands in `failed`.
		const done = [...held, ...pausedActive].map(i => i.id)
		return this.schedulerCommandResult(done, [])
	}

	async suspendForExit(): Promise<void> {
		await suspendQueueForExit({items: () => this.items, activeIds: () => this.activeItemIds(), holdScheduler: () => this.scheduler.set(true, {silent: true}), pause: id => this.pause(id), requeued: this.exitRequeued, save: () => this.saveQueue(), summary: () => this.statusSummary()})
		await this.flushPendingCleanups()
		await this.persistScheduler.flush()
	}

	flushPendingCleanups(): Promise<void> {
		return this.undoStore.flushAll()
	}

	private activeItemIds(): string[] {
		return this.items.flatMap(i => (i.status === QUEUE_STATUS.running || (i.status === QUEUE_STATUS.pending && this.spawning.has(i.id)) ? [i.id] : []))
	}

	// Reads the flag at the end, not the intent: a resume that lands while a
	// pause-all awaits its items leaves the scheduler running.
	private schedulerCommandResult(done: string[], failed: QueueSchedulerCommandFailure[]): QueueSchedulerCommandResult {
		return {scheduler: this.scheduler.paused ? 'paused' : 'running', done, failed}
	}

	// Live-applied concurrency cap; lowering never kills running downloads.
	setConcurrentDownloads(value: number): void {
		const cap = Math.max(1, Math.trunc(value))
		this.normalCap = cap
		this.maxConcurrent = cap + PRIORITY_LANE_HEADROOM
		this.downloadService.setMaxConcurrent(this.maxConcurrent)
		logger.info('Concurrency changed', {normalCap: this.normalCap, ceiling: this.maxConcurrent, snapshot: this.statusSummary()})
		this.recomputeSchedule()
	}

	setAutoRetryAttempts(value: number): void {
		this.autoRetry.setAttempts(value, this.items)
	}

	setAutoRemoveCompleted(value: boolean): void {
		this.autoRemove.setEnabled(value)
	}

	// Best-effort artifact cleanup — see ./download/queueArtifactCleanup.
	private readonly artifactCleanup: QueueArtifactCleanup

	async resume(itemId: string): Promise<Result<void>> {
		const item = this.findItem(itemId)
		if (!item) return fail(createAppError('validation', `queue item ${itemId} not found`))

		this.breaker.reset()
		if (item.status === QUEUE_STATUS.pausedHeld) {
			this.resumeHeld(item)
			return ok(undefined)
		}

		if (item.status !== QUEUE_STATUS.pausedActive) {
			return fail(createAppError('validation', `cannot resume item in status ${item.status}`))
		}
		// Already starting: a second job would work in, and then delete, the same partial folder.
		if (this.spawning.has(itemId)) return ok(undefined)

		// Try in-session resume first; with every slot taken or its site in a cooldown, wait as pending so the partial folder stays safe.
		if (countQueueSlots(this.items, this.spawning).active >= this.maxConcurrent || this.siteHold.admit(item, Date.now()).kind === 'hold') {
			this.commit({kind: 'patch', itemId, reason: 'resume:wait', patcher: prev => ({...prev, status: QUEUE_STATUS.pending, progressDetail: null})})
			return ok(undefined)
		}
		if (item.lastJobId) {
			const resumeResult = await this.downloadService.resume(item.lastJobId, {explicit: item.lane === 'priority'})
			if (resumeResult.ok && resumeResult.data.resumed) {
				this.commit({kind: 'event', itemId, evt: {kind: 'resumed'}})
				return ok(undefined)
			}
			// The wait can be long: a cancel, remove or another resume may have moved the item on.
			const current = this.findItem(itemId)
			if (current?.status !== QUEUE_STATUS.pausedActive || current.lastJobId !== item.lastJobId) return ok(undefined)
			// The old job still exists: a fresh start now would leave it running or parked as an orphan.
			if (resumeResult.ok && resumeResult.data.jobLive) return fail(createAppError('conflict', 'The download is still pausing; resume it again in a moment'))
		}

		const tempDir = await QueueResumeLifecycle.validateTempDir(item.tempDir)
		if (item.tempDir && !tempDir) logger.debug('resume: persisted tempDir missing — restarting fresh', {itemId, tempDir: item.tempDir})
		// The folder check is async too: another resume, a cancel or a remove may have come first.
		if (this.spawning.has(itemId) || this.findItem(itemId)?.status !== QUEUE_STATUS.pausedActive) return ok(undefined)
		return this.spawnViaStart(itemId, tempDir)
	}

	// A held row naming a job was paused while that parked job was resuming: back
	// to pending with it, so the spawn resumes the job instead of starting another.
	private resumeHeld(item: QueueItem): void {
		if (item.lastJobId) this.commit({kind: 'patch', itemId: item.id, reason: 'resume:heldParked', patcher: prev => ({...prev, status: QUEUE_STATUS.pending})})
		else this.commit({kind: 'event', itemId: item.id, evt: {kind: 'retry-reset'}})
	}

	async cancel(itemId: string | null): Promise<Result<void>> {
		if (itemId === null) {
			await this.downloadService.cancel()
			const ids = this.items.flatMap(i => (i.status === QUEUE_STATUS.probing || i.status === QUEUE_STATUS.needsChoice || i.status === QUEUE_STATUS.running || i.status === QUEUE_STATUS.pausedActive || i.status === QUEUE_STATUS.pausedHeld || i.status === QUEUE_STATUS.pending ? [i.id] : []))
			logger.info('cancelAll', {ids: ids.length, snapshot: this.statusSummary()})
			// Suppress the scheduler during the sweep, or the first commit starts a fresh download that
			// the loop then cancels while its yt-dlp keeps downloading. Silent: not a user-facing pause.
			this.sleep.clear()
			this.scheduler.set(true, {silent: true})
			await this.inBulk(async () => {
				try {
					this.autoRetry.clearAll(this.items)
					for (const id of ids) {
						const item = this.findItem(id)
						if (item && this.probeLifecycle.discard(item, 'cancelled')) continue
						if (item) await this.artifactCleanup.cleanup(item)
						const jobId = item?.lastJobId
						if (jobId) this.forgetProgressState(jobId)
						this.commit({kind: 'event', itemId: id, evt: {kind: 'cancelled'}})
					}
				} finally {
					// Before the bulk exit persists and reschedules, and even if a cleanup throws. Emit the
					// unpause only when it undoes a renderer-visible pause.
					this.scheduler.set(false, {silent: !this.scheduler.userPaused})
				}
			})
			logger.info('cancelAll done', {snapshot: this.statusSummary()})
			return ok(undefined)
		}

		const item = this.findItem(itemId)
		if (!item || this.probeLifecycle.discard(item, 'cancelled')) return ok(undefined)
		this.autoRetry.clear(itemId)

		// A pending or held row with a job id still has a job parked or starting.
		if ((item.status === QUEUE_STATUS.pending || item.status === QUEUE_STATUS.pausedHeld) && !item.lastJobId) {
			await this.artifactCleanup.cleanup(item)
			this.commit({kind: 'event', itemId, evt: {kind: 'cancelled'}})
			return ok(undefined)
		}

		if (item.lastJobId) {
			await this.downloadService.cancel(item.lastJobId)
			this.forgetProgressState(item.lastJobId)
		}
		await this.artifactCleanup.cleanup(item)
		this.commit({kind: 'event', itemId, evt: {kind: 'cancelled'}})
		return ok(undefined)
	}

	async retry(itemId: string): Promise<Result<void>> {
		const item = this.findItem(itemId)
		if (!item) return fail(createAppError('validation', `queue item ${itemId} not found`))
		if (item.status !== QUEUE_STATUS.error && item.status !== QUEUE_STATUS.cancelled) {
			return fail(createAppError('validation', `cannot retry item in status ${item.status}`))
		}
		if (item.job.kind === 'unresolved') return fail(createAppError('validation', 'cannot retry a probe-stage item — the link must be submitted again'))
		const duplicate = findDuplicateLiveRowForRetry(item, this.items)
		if (duplicate) return fail(createAppError('conflict', `Already queued: ${duplicate.url}`))
		this.autoRetry.reset(itemId)
		this.breaker.reset()
		const resumeContext = item.status === QUEUE_STATUS.error ? await QueueResumeLifecycle.validResumeContext(item) : undefined
		if (item.resumeContext && !resumeContext) {
			this.commit({kind: 'patch', itemId, reason: 'retry:clearMissingResumeContext', patcher: prev => ({...prev, resumeContext: undefined})})
		}
		this.commit({kind: 'event', itemId, evt: {kind: 'retry-reset'}})
		return ok(undefined)
	}

	// eslint-disable-next-line @typescript-eslint/require-await -- Result API is async
	async setLane(itemId: string, lane: QueueLane): Promise<Result<void>> {
		const item = this.findItem(itemId)
		if (!item) return fail(createAppError('validation', `queue item ${itemId} not found`))
		// Lane is intent, so only rows that can still start have one to change.
		if (item.status === QUEUE_STATUS.done || item.status === QUEUE_STATUS.cancelled || item.status === QUEUE_STATUS.error) {
			return fail(createAppError('validation', `cannot change lane of item in status ${item.status}`))
		}
		if (item.lane === lane) return ok(undefined)
		this.commit({kind: 'patch', itemId, reason: `setLane:${lane}`, patcher: prev => ({...prev, lane})})
		return ok(undefined)
	}

	clearCompleted(): Promise<Result<UndoRemovalResult>> {
		return this.clearByScope('done')
	}

	clearFailedAndCancelled(): Promise<Result<UndoRemovalResult>> {
		return this.clearByScope('failed-and-cancelled')
	}

	private async clearByScope(scope: ClearScope): Promise<Result<UndoRemovalResult>> {
		const removed = await this.inBulk(() =>
			removeClearable(
				() => this.items,
				itemId => this.commit({kind: 'remove', itemId, reason: 'removed'}),
				scope
			)
		)
		const undoId = this.undoStore.record(removed, item => this.artifactCleanup.cleanup(item))
		return ok(undoId ? {undoId, count: removed.length} : {count: 0})
	}

	undoRemove(undoId: string): Result<{restored: number}> {
		const entries = this.undoStore.take(undoId)
		if (!entries) return ok({restored: 0})
		const {items, restored} = restoreUndoEntries(this.items, entries)
		if (restored === 0) return ok({restored: 0})
		this.items = items
		this.itemIndex.rebuild(this.items)
		this.persist()
		this.autoRetry.rearmPersisted(entries.flatMap(entry => this.findItem(entry.item.id) ?? []))
		this.emit('snapshot', this.snapshotPayload())
		this.recomputeSchedule()
		return ok({restored})
	}

	applySelectionAction(action: QueueSelectionAction, itemIds: string[]): Promise<Result<QueueSelectionCommandResult>> {
		return this.inBulk(() =>
			applyQueueSelectionAction(
				{
					cancel: itemId => this.cancel(itemId),
					findItem: itemId => this.findItem(itemId),
					pause: itemId => this.pause(itemId),
					remove: itemId => this.remove(itemId).then(r => (r.ok ? ok(undefined) : r)),
					resume: itemId => this.resume(itemId),
					retry: itemId => this.retry(itemId),
					setLane: (itemId, lane) => this.setLane(itemId, lane)
				},
				action,
				itemIds
			)
		)
	}

	changeOutputTarget(itemIds: string[], outputDir: string): Promise<Result<QueueOutputTargetChangeResult>> {
		return this.inBulk(() => changeQueueOutputTarget({findItem: itemId => this.findItem(itemId), patchItem: (itemId, reason, patcher) => this.commit({kind: 'patch', itemId, reason, patcher})}, itemIds, outputDir))
	}

	async remove(itemId: string, reason: 'removed' | 'autoRemoved' = 'removed'): Promise<Result<UndoRemovalResult>> {
		const index = this.items.findIndex(entry => entry.id === itemId)
		const item = index >= 0 ? this.items[index] : undefined
		if (!item || this.probeLifecycle.discard(item, 'removed')) return ok({count: 0})
		if (item.status === QUEUE_STATUS.running) return fail(createAppError('validation', 'cannot remove a running item — cancel it first'))
		if ((item.status === QUEUE_STATUS.pausedActive || item.status === QUEUE_STATUS.pending || item.status === QUEUE_STATUS.pausedHeld) && item.lastJobId) {
			// Its partial files wait for the end of the undo time, like every removed row's.
			const cancelResult = await this.downloadService.cancel(item.lastJobId, {keepParkedFiles: true})
			if (!cancelResult.ok) return fail(cancelResult.error)
			this.forgetProgressState(item.lastJobId)
		}
		this.autoRetry.clear(itemId)
		this.autoRemove.clear(itemId)
		this.commit({kind: 'remove', itemId, reason})
		if (reason === 'autoRemoved') {
			await this.artifactCleanup.cleanup(item)
			return ok({count: 1})
		}
		const undoId = this.undoStore.record([{item, index}], target => this.artifactCleanup.cleanup(target))
		return ok(undoId ? {undoId, count: 1} : {count: 1})
	}

	// event ingestion --------------------------------------------------------

	consumeStatusEvent(event: StatusEvent): void {
		const item = this.findByJobId(event.jobId)
		if (!item) return
		if (event.stage === 'done') {
			this.finalArtifactTargets.remember(event.jobId, item.id)
			this.forgetProgressState(event.jobId)
			void this.artifactCleanup.cleanupProbeInfoJson(item)
			// The pause between jobs is the normal lane's only.
			if (item.lane === 'normal') this.sleep.arm()
			this.breaker.settled(item, null)
			this.commit({kind: 'event', itemId: item.id, evt: {kind: 'completed', finishedAt: nowIso(), lastStatusKey: event.statusKey, params: event.params}})
			this.autoRemove.schedule(item.id)
			return
		}
		if (event.stage === 'error') {
			this.forgetProgressState(event.jobId)
			// Cancellation arrives as STATUS_KEY.cancelled — already projected via
			// the cancel command path. Skip a redundant transition.
			if (event.statusKey === 'cancelled') return
			if (item.lane === 'normal') this.sleep.arm()
			const error = event.error ?? {kind: 'unknown' as const, raw: ''}
			this.breaker.settled(item, error)
			this.commit({kind: 'event', itemId: item.id, evt: {kind: 'failed', error, resumeContext: event.resumeContext, lastStatusKey: event.statusKey, params: event.params}})
			// Read again after the commit: `item` still has the old retryCount.
			const failedItem = this.findItem(item.id)
			if (failedItem) this.autoRetry.schedule(failedItem, error)
			return
		}
		// Phase transition — non-status update for "Merging…", "Embedding…", etc.
		// Skip for terminal states to avoid stale events mutating cancelled/done.
		if (item.status === QUEUE_STATUS.cancelled || item.status === QUEUE_STATUS.done) return
		commitPhaseStatus({patch: (reason, patcher) => this.commit({kind: 'patch', itemId: item.id, reason, patcher}), persistNow: () => this.persist(true)}, event)
	}

	private forgetProgressState(jobId: string): void {
		this.jobProgress.forget(jobId)
	}

	consumeProgressEvent(event: ProgressEvent): void {
		const item = this.findByJobId(event.jobId)
		if (!item) return
		if (this.breaker.progressed(item, event)) this.recomputeSchedule()
		const update = this.jobProgress.read(item, event)
		// A post-download phase drops the line, and with it any coalesced progress
		// a racing event re-enqueued before the phase patch landed.
		if (!update) {
			this.progress.drop(item.id)
			return
		}
		this.commit({kind: 'event', itemId: item.id, evt: {kind: 'progress', ...update}})
	}

	consumeArtifactEvent(event: QueueArtifactEvent): void {
		ingestQueueArtifactEvent({items: () => this.items, finalTargets: this.finalArtifactTargets, commitPatch: (itemId, reason, patcher) => this.commit({kind: 'patch', itemId, reason, patcher})}, event)
	}

	// commit pipeline --------------------------------------------------------

	// Transitions and phase patches bypass the coalescer so stale progress never
	// reverts a newer state (progress fields ride along on every QueueItem).
	private emitImmediate(item: QueueItem): void {
		this.progress.drop(item.id)
		this.emit('updated', {item})
	}

	// Test/quit seam: wait for any pending or in-flight queue save to settle.
	flushSaves(): Promise<void> {
		return this.persistScheduler.flush()
	}

	flushPendingProgressForTests(): void {
		this.progress.flushNow()
	}

	private commit(mutation: Mutation): void {
		if (!isProgressOnlyMutation(mutation)) logger.debug('commit', {mutation: describeMutation(mutation)})
		switch (mutation.kind) {
			case 'add': {
				const atIdx = this.items.length
				this.items.push(...mutation.items)
				this.itemIndex.add(atIdx, mutation.items)
				this.persist()
				this.emit('added', {items: mutation.items, atIdx})
				this.titleBackfill.enqueueForItems(mutation.items)
				break
			}
			case 'event': {
				const idx = this.itemIndex.indexOf(mutation.itemId)
				if (idx < 0) return
				const prev = this.items[idx]
				const illegal = illegalTransition(prev, mutation.evt)
				if (illegal) {
					logger.debug('Skipping illegal transition', {itemId: mutation.itemId, evt: mutation.evt.kind, reason: illegal})
					return
				}
				const next = transition(prev, mutation.evt)
				this.itemIndex.replaceAt(this.items, idx, prev, next)
				// Progress updates never need a disk write (demoted on persist).
				if (!isProgressOnlyMutation(mutation)) this.persist()
				// Write the playlist M3U incrementally after each completed item.
				if (next.status === QUEUE_STATUS.done && next.playlistGroupId && next.writeM3u !== false) {
					const groupId = next.playlistGroupId
					void this.playlistM3u.write(groupId).catch(err => {
						logger.error('Failed to write playlist M3U', {playlistGroupId: groupId, error: err instanceof Error ? err.message : String(err)})
					})
				}
				if (mutation.evt.kind === 'progress') this.progress.enqueue(next)
				else this.emitImmediate(next)
				break
			}
			case 'patch': {
				const idx = this.itemIndex.indexOf(mutation.itemId)
				if (idx < 0) return
				const prev = this.items[idx]
				const next = mutation.patcher(prev)
				this.itemIndex.replaceAt(this.items, idx, prev, next)
				this.persist(mutation.reason !== 'titleBackfill' && mutation.reason !== 'tempDir' && mutation.reason !== 'artifact:disk-check')
				this.emitImmediate(next)
				break
			}
			case 'remove': {
				const idx = this.itemIndex.indexOf(mutation.itemId)
				if (idx < 0) return
				this.itemIndex.removeAt(this.items, idx)
				this.persist()
				this.progress.drop(mutation.itemId)
				this.emit('removed', {itemId: mutation.itemId, reason: mutation.reason})
				break
			}
		}
		if (this.bulkDepth === 0 && !isProgressOnlyMutation(mutation)) this.recomputeSchedule()
	}

	// scheduler --------------------------------------------------------------

	// Wakes rows held by signed-in pacing after settings change (M-188).
	wakeScheduler(): void {
		this.recomputeSchedule()
	}

	private recomputeSchedule(): void {
		// Global pause; an explicit start or resume of one row does not go through here.
		if (this.scheduler.paused) {
			logger.debug('recomputeSchedule skipped (queue paused)', {snapshot: this.statusSummary()})
			return
		}
		const now = Date.now()
		let {active: activeCount, normal: normalRunning} = countQueueSlots(this.items, this.spawning)
		this.breaker.beginPass()
		let armSleep = false
		let earliestHold: number | null = null
		const spawned: string[] = []
		const held: string[] = []
		for (const item of this.items) {
			if (item.status !== QUEUE_STATUS.pending) continue
			if (this.spawning.has(item.id)) continue
			if (activeCount >= this.maxConcurrent) break
			// Priority rows skip the normal lane's cap and pause.
			const priority = item.lane === 'priority'
			if (!priority && normalRunning >= this.normalCap) continue
			if (!priority && this.sleep.blocksAt(now)) {
				armSleep = true
				continue
			}
			if (this.breaker.holds(item, now)) continue
			const start = this.siteHold.admit(item, now)
			if (start.kind === 'hold') {
				if (start.until !== 'full') earliestHold = Math.min(earliestHold ?? start.until, start.until)
				const wait = this.siteHold.visibleSignedInWait(start, now)
				if (wait?.until !== item.signedInWait?.until || wait?.reason !== item.signedInWait?.reason) this.emitImmediate(Object.assign(item, {signedInWait: wait}))
				held.push(item.id)
				continue
			}
			this.breaker.started(item)
			this.beginSpawn(item.id, start.reservation)
			spawned.push(item.id)
			activeCount++
			if (!priority) normalRunning++
		}
		this.scheduleLog.record({spawned, held, heldUntil: earliestHold, armSleep, sleepUntil: this.sleep.deadline, activeCount, normalRunning, normalCap: this.normalCap, ceiling: this.maxConcurrent}, () => this.statusSummary())

		this.breaker.endPass(now)
		this.sleep.sync(armSleep, now, () => this.recomputeSchedule())
		this.siteHold.sync(earliestHold, now, () => this.recomputeSchedule())
	}

	private beginSpawn(itemId: string, signedInReservation: string | undefined): void {
		if (this.spawning.has(itemId)) return
		this.spawning.add(itemId)
		const item = this.findItem(itemId)
		logger.info('beginSpawn', {itemId, lane: item?.lane, hasTempDir: Boolean(item?.tempDir ?? item?.resumeContext?.tempDir), spawningSize: this.spawning.size})
		void this.spawnViaStart(itemId, undefined, signedInReservation).catch(err => {
			logger.error('Auto-start failed', {itemId, error: err instanceof Error ? err.message : String(err)})
		})
	}

	private async spawnViaStart(itemId: string, tempDir: string | undefined, signedInReservation?: string): Promise<Result<void>> {
		this.spawning.add(itemId)
		try {
			const item = this.findItem(itemId)
			if (!item) return fail(createAppError('validation', `queue item ${itemId} not found`))
			const deps = {
				downloadService: this.downloadService,
				probeInfoJsonCache: this.probeInfoJsonCache,
				findItem: (id: string) => this.findItem(id),
				commitEvent: (id: string, evt: QueueEvent) => this.commit({kind: 'event', itemId: id, evt}),
				patch: (id: string, reason: string, patcher: (prev: QueueItem) => QueueItem) => this.commit({kind: 'patch', itemId: id, reason, patcher}),
				settled: () => this.endSpawn(itemId),
				startFailed: (row: QueueItem) => this.breaker.failed(row, 'tool'),
				startIdentity: (row: QueueItem) => this.siteHold.startIdentity(row)
			}
			return await spawnQueueJob(deps, item, tempDir, signedInReservation)
		} catch (err) {
			// Its row is as it was: planning again now would start it again, forever.
			this.spawning.delete(itemId)
			throw err
		} finally {
			this.endSpawn(itemId)
		}
	}

	// Plan once more after this tick if the settled row left its slot.
	private endSpawn(itemId: string): void {
		if (!this.spawning.delete(itemId) || this.findItem(itemId)?.status === QUEUE_STATUS.running) return
		queueMicrotask(() => this.bulkDepth === 0 && this.recomputeSchedule())
	}

	// helpers ----------------------------------------------------------------

	private findItem(itemId: string): QueueItem | undefined {
		return this.itemIndex.findById(this.items, itemId)
	}

	findByJobId(jobId: string): QueueItem | undefined {
		return this.itemIndex.findByJobId(jobId)
	}

	private async inBulk<T>(run: () => T | Promise<T>): Promise<T> {
		this.bulkDepth++
		try {
			return await run()
		} finally {
			this.bulkDepth--
			if (this.bulkDepth === 0) {
				this.persist()
				this.recomputeSchedule()
			}
		}
	}

	private persist(immediate = true): void {
		if (this.bulkDepth > 0) return
		if (immediate) this.persistScheduler.flushNow()
		else this.persistScheduler.schedule()
	}

	// The file keeps the user's pause flag, and the rows quitting stopped as pending.
	private async saveQueue(): Promise<void> {
		const saved = await this.queueStore.save(queueForNextLaunch(this.items, this.exitRequeued), this.scheduler.userPaused)
		if (!saved.ok) throw new Error(saved.error.message)
	}

	// Diagnostic helpers kept inline so log post-mortems work without dev builds.
	private statusSummary(): Record<string, number> {
		return statusSummary(this.items, this.spawning.size, this.scheduler.paused)
	}
}
