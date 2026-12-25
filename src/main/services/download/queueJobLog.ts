// What a download said about itself, kept for as long as its row is in the
// queue.
//
// Held in memory and never written to the queue file: a log belongs to the run,
// not to the row, and a restart starts a fresh one rather than resurrecting
// lines whose files may be long gone.
//
// Kept by job rather than by row because that is what the events carry; the
// caller maps a row to its job when it asks. A row that is retried gets a new
// job and so a new log, which is the honest answer -- the lines from the run
// that failed describe a different attempt.

import {redactDiagnosticLog} from '../diagnosticRedaction.js'
import {sanitizeLogLine} from './progressParser.js'

// Enough to carry the format choice, the destination and the failure that
// followed, which is what a log is read for. Older lines fall off the front.
export const QUEUE_LOG_MAX_LINES = 400
// A ceiling on the jobs held at once, so a long session cannot grow without
// bound; the least recently written job goes first.
export const QUEUE_LOG_MAX_JOBS = 40

export class QueueJobLog {
	// Insertion order is recency of write: re-recording a job moves it to the end.
	private readonly lines = new Map<string, string[]>()

	/** One line of a job's output, trimmed and redacted; blank lines are not kept. */
	record(jobId: string, line: string): void {
		const raw = line.trimEnd()
		if (raw.trim() === '') return
		const text = redactDiagnosticLog(sanitizeLogLine(raw))
		const existing = this.lines.get(jobId)
		if (existing) this.lines.delete(jobId)
		const next = existing ?? []
		next.push(text)
		if (next.length > QUEUE_LOG_MAX_LINES) next.splice(0, next.length - QUEUE_LOG_MAX_LINES)
		this.lines.set(jobId, next)
		this.evict()
	}

	/** The lines a job has written, oldest first; empty when it wrote none. */
	read(jobId: string | undefined): string[] {
		if (jobId === undefined) return []
		return [...(this.lines.get(jobId) ?? [])]
	}

	forget(jobId: string): void {
		this.lines.delete(jobId)
	}

	clear(): void {
		this.lines.clear()
	}

	/** How many jobs are held, for the tests and for the ceiling above. */
	size(): number {
		return this.lines.size
	}

	private evict(): void {
		while (this.lines.size > QUEUE_LOG_MAX_JOBS) {
			const oldest = this.lines.keys().next()
			if (oldest.done) return
			this.lines.delete(oldest.value)
		}
	}
}
