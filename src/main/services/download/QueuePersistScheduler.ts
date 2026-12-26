export interface QueuePersistSchedulerOptions {
	debounceMs?: number
	maxWaitMs?: number
	lockRetryMs?: number
}

const DEFAULT_DEBOUNCE_MS = 250
const DEFAULT_MAX_WAIT_MS = 1_000
const DEFAULT_LOCK_RETRY_MS = 1_200

/**
 * Coalesces high-frequency non-critical queue mutations (250 ms debounce,
 * 1,000 ms maxWait) while letting critical lifecycle transitions flush
 * immediately. Guarantees at most one in-flight save at a time so older
 * snapshots can never overtake newer ones, and schedules a delayed retry
 * when a save fails (for example, while antivirus or sync tools lock queue.json).
 */
export class QueuePersistScheduler {
	private readonly debounceMs: number
	private readonly maxWaitMs: number
	private readonly lockRetryMs: number
	private debounceTimer: ReturnType<typeof setTimeout> | null = null
	private maxWaitTimer: ReturnType<typeof setTimeout> | null = null
	private retryTimer: ReturnType<typeof setTimeout> | null = null
	private inFlight: Promise<void> | null = null
	private dirty = false

	constructor(
		private readonly write: () => Promise<boolean>,
		options: QueuePersistSchedulerOptions = {}
	) {
		this.debounceMs = options.debounceMs ?? DEFAULT_DEBOUNCE_MS
		this.maxWaitMs = options.maxWaitMs ?? DEFAULT_MAX_WAIT_MS
		this.lockRetryMs = options.lockRetryMs ?? DEFAULT_LOCK_RETRY_MS
	}

	/** Coalesced save for non-critical metadata/title/stage updates. */
	schedule(): void {
		this.dirty = true
		this.clearRetryTimer()
		if (this.debounceTimer) clearTimeout(this.debounceTimer)
		this.debounceTimer = setTimeout(() => {
			this.clearCoalesceTimers()
			this.kick()
		}, this.debounceMs)
		this.debounceTimer.unref?.()
		if (!this.maxWaitTimer) {
			this.maxWaitTimer = setTimeout(() => {
				this.clearCoalesceTimers()
				this.kick()
			}, this.maxWaitMs)
			this.maxWaitTimer.unref?.()
		}
	}

	/** Immediate save for critical user/lifecycle transitions. */
	flushNow(): void {
		this.dirty = true
		this.clearCoalesceTimers()
		this.clearRetryTimer()
		this.kick()
	}

	/** Waits until any pending/in-flight save settles (used by quit/suspendForExit). */
	async flush(): Promise<void> {
		this.clearCoalesceTimers()
		this.clearRetryTimer()
		if (this.dirty) this.kick()
		while (this.inFlight) {
			await this.inFlight
		}
	}

	dispose(): void {
		this.clearCoalesceTimers()
		this.clearRetryTimer()
		this.dirty = false
	}

	private kick(): void {
		if (this.inFlight) return
		if (!this.dirty) return
		this.dirty = false
		const run = (async () => {
			let ok = false
			try {
				ok = await this.write()
			} catch {
				ok = false
			}
			if (!ok) {
				this.dirty = true
				this.scheduleRetry()
			}
		})()
		this.inFlight = run.finally(() => {
			this.inFlight = null
			if (this.dirty && !this.retryTimer && !this.debounceTimer && !this.maxWaitTimer) {
				this.kick()
			}
		})
	}

	private scheduleRetry(): void {
		if (this.retryTimer) return
		this.retryTimer = setTimeout(() => {
			this.retryTimer = null
			if (this.dirty) this.kick()
		}, this.lockRetryMs)
		this.retryTimer.unref?.()
	}

	private clearCoalesceTimers(): void {
		if (this.debounceTimer) {
			clearTimeout(this.debounceTimer)
			this.debounceTimer = null
		}
		if (this.maxWaitTimer) {
			clearTimeout(this.maxWaitTimer)
			this.maxWaitTimer = null
		}
	}

	private clearRetryTimer(): void {
		if (this.retryTimer) {
			clearTimeout(this.retryTimer)
			this.retryTimer = null
		}
	}
}
