import log from 'electron-log/main.js'
import {unknownToMessage} from '@main/utils/errorFactory.js'

const logger = log.scope('queue')

const QUIET_MS = 5 * 60_000

// A queue that cannot be saved fails again on every change. The log and the
// user hear of it once, then again every QUIET_MS while it lasts. A warning
// raised before anything listens does not start the quiet time.
export class QueueSaveWarning {
	private shownAt: number | null = null

	// True when something listened, as EventEmitter.emit answers.
	constructor(private readonly show: () => boolean) {}

	raise(error: unknown): void {
		const now = Date.now()
		if (this.shownAt !== null && now - this.shownAt < QUIET_MS) return
		logger.error('Queue persist failed', {error: unknownToMessage(error)})
		if (this.show()) this.shownAt = now
	}
}
