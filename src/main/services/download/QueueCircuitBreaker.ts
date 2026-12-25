// Holds waiting rows while starting them can only fail: the computer is
// offline, or the last few downloads failed one after the other because they
// could not connect or yt-dlp did not start. Without it one lost connection
// turns a whole waiting queue into failed rows.
//
//   closed     rows start as usual.
//   open       after FAILURES_TO_HOLD such failures in a row: nothing starts
//              until the wait is over.
//   half open  the wait is over: one row starts as a trial. Bytes, or any answer
//              from the site, close it; another such failure waits longer.
//
// Failures that all came from one site hold only that site's rows, so a dead
// site does not stop the others. A second failing site, or a tool that does not
// start, holds every row. Offline holds every row too, spends no trial, and ends
// the hold when the connection is back. Rows already running are never touched.

import log from 'electron-log/main.js'
import type {QueueStartsHeldReason} from '@shared/queueHoldSchemas.js'
import {requestSiteFor} from '@shared/sites/index.js'
import type {LocalizedError, ProgressEvent, QueueItem} from '@shared/types.js'

const logger = log.scope('queue')

export const FAILURES_TO_HOLD = 3
export const HOLD_BACKOFF_MS = [15_000, 30_000, 60_000] as const
// Electron's main process gets no event when the connection returns.
export const OFFLINE_CHECK_MS = 5_000

// What Node reports when the system refuses to run a program at all.
const SPAWN_REFUSED = /^spawn (?:.* )?[A-Z]+$/

// Why a download's failure says the next one would fail too; null when it does not.
export function startFailureReason(error: LocalizedError): QueueStartsHeldReason | null {
	if (error.kind === 'network' || error.kind === 'chunkTransferFailure') return 'connection'
	return error.kind === 'unknown' && SPAWN_REFUSED.test(error.raw) ? 'tool' : null
}

export interface QueueCircuitBreakerDeps {
	// Plans the queue again.
	wake: () => void
	// Tells the user once per hold; true when something listened.
	notify: (reason: QueueStartsHeldReason) => boolean
	// Whether the row is still starting or running.
	isLive: (itemId: string) => boolean
}

export class QueueCircuitBreaker {
	isOnline: () => boolean = () => true

	private failures = 0
	private readonly sites = new Set<string>()
	private toolFailed = false
	// Set while open: when a trial may start, and which wait this is.
	private openUntil: number | null = null
	private backoffStep = 0
	private trialId: string | null = null
	private offline = false
	// The user asked for a download although the system says offline.
	private overridden = false
	// This hold has its log line, and its notice.
	private logged = false
	private notified = false
	private rowsWait = false
	private timer: NodeJS.Timeout | null = null

	constructor(private readonly deps: QueueCircuitBreakerDeps) {}

	// A pass of the scheduler: beginPass, then holds() per row, then endPass.
	beginPass(): void {
		this.rowsWait = false
		// A trial the user paused, cancelled or removed answered nothing.
		if (this.trialId !== null && !this.deps.isLive(this.trialId)) this.trialId = null
		const online = this.isOnline()
		if (online) this.overridden = false
		const wasOffline = this.offline
		this.offline = !online && !this.overridden
		if (wasOffline && online) this.close()
	}

	holds(item: QueueItem, now: number): boolean {
		const held = this.offline || (this.openUntil !== null && this.covers(item) && (this.trialId !== null || now < this.openUntil))
		this.rowsWait ||= held
		return held
	}

	// The row takes a slot now. While open, it is the trial.
	started(item: QueueItem): void {
		if (this.openUntil !== null && this.covers(item)) this.trialId = item.id
	}

	endPass(now: number): void {
		if (this.timer) clearTimeout(this.timer)
		this.timer = null
		if (!this.rowsWait) return
		const reason = this.toolFailed && !this.offline ? 'tool' : 'connection'
		if (!this.logged) logger.warn('Queue starts held', {reason: 'offline'})
		this.logged = true
		this.notified ||= this.deps.notify(reason)
		// With a trial out, its own end plans the queue again.
		const wakeAt = this.offline ? now + OFFLINE_CHECK_MS : this.trialId === null ? this.openUntil : null
		if (wakeAt === null) return
		this.timer = setTimeout(
			() => {
				this.timer = null
				this.deps.wake()
			},
			Math.max(0, wakeAt - now)
		)
		this.timer.unref?.()
	}

	// A download ended: `error` is null when it was saved.
	settled(item: QueueItem, error: LocalizedError | null): void {
		const reason = error && startFailureReason(error)
		if (reason) this.failed(item, reason)
		else this.worked(item)
	}

	// True when the bytes ended a hold, so the caller plans the queue again: a
	// progress report alone does not.
	progressed(item: QueueItem, event: ProgressEvent): boolean {
		return this.failures > 0 && ((event.percent ?? 0) > 0 || (event.speedBps ?? 0) > 0) && this.worked(item)
	}

	failed(item: QueueItem, reason: QueueStartsHeldReason): void {
		const now = Date.now()
		this.failures++
		if (reason === 'tool') this.toolFailed = true
		else this.sites.add(requestSiteFor(item.url))
		if (this.openUntil === null) {
			if (this.failures < FAILURES_TO_HOLD) return
			this.openUntil = now + HOLD_BACKOFF_MS[0]
			this.logged = true
			logger.warn('Queue starts held', {reason, failures: this.failures, everySite: this.coversEverySite, retryInMs: HOLD_BACKOFF_MS[0]})
			return
		}
		// Rows that ran before the hold still fail during it; only the trial counts.
		if (item.id !== this.trialId) return
		this.trialId = null
		this.backoffStep = Math.min(this.backoffStep + 1, HOLD_BACKOFF_MS.length - 1)
		this.openUntil = now + (HOLD_BACKOFF_MS[this.backoffStep] ?? HOLD_BACKOFF_MS[0])
	}

	// Bytes arrived or the site answered. Another site's answer says nothing
	// about the one that fails. True when it ended a hold.
	private worked(item: QueueItem): boolean {
		if (this.failures === 0 || !this.covers(item)) return false
		const wasOpen = this.openUntil !== null
		this.close()
		return wasOpen
	}

	// The user asked for a download now: they know better than the last failures.
	reset(): void {
		this.overridden = true
		this.offline = false
		this.close()
	}

	private close(): void {
		if (this.logged) logger.info('Queue starts resumed', {failures: this.failures})
		this.failures = 0
		this.sites.clear()
		this.toolFailed = false
		this.openUntil = null
		this.backoffStep = 0
		this.trialId = null
		this.logged = false
		this.notified = false
	}

	private get coversEverySite(): boolean {
		return this.toolFailed || this.sites.size > 1
	}

	private covers(item: QueueItem): boolean {
		return this.coversEverySite || this.sites.has(requestSiteFor(item.url))
	}
}
