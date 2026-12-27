// What a download said about itself, kept for as long as its row is in the
// queue.
//
// Held in memory and never written to the queue file: a log belongs to the run,
// not to the row, and a restart starts a fresh one rather than resurrecting
// lines whose files may be long gone.
//
// Kept by row, because a row that has ended no longer names its job, and that is
// when its log is read. A row that is retried gets a new job, and the first line
// of that job starts a fresh log: the lines of the run that failed describe a
// different attempt.

import {redactDiagnosticLog} from '../diagnosticRedaction.js'
import {sanitizeLogLine} from './progressParser.js'

// Enough to carry the format choice, the destination and the failure that
// followed, which is what a log is read for. Older lines fall off the front.
const QUEUE_LOG_MAX_LINES = 400
// A ceiling on the rows held at once, so a long session cannot grow without
// bound; the least recently written row goes first.
const QUEUE_LOG_MAX_ROWS = 40

interface RowLog {
	jobId: string
	lines: string[]
}

export class QueueJobLog {
	// Insertion order is recency of write: re-recording a row moves it to the end.
	private readonly rows = new Map<string, RowLog>()

	/** One line of a row's running job, trimmed and redacted; blank lines are not kept. */
	record(itemId: string, jobId: string, line: string): void {
		const raw = line.trimEnd()
		if (raw.trim() === '') return
		const text = redactDiagnosticLog(sanitizeLogLine(raw))
		const existing = this.rows.get(itemId)
		if (existing) this.rows.delete(itemId)
		const lines = existing?.jobId === jobId ? existing.lines : []
		lines.push(text)
		if (lines.length > QUEUE_LOG_MAX_LINES) lines.splice(0, lines.length - QUEUE_LOG_MAX_LINES)
		this.rows.set(itemId, {jobId, lines})
		this.evict()
	}

	/** The lines of the row's latest job, oldest first; empty when it wrote none. */
	read(itemId: string): string[] {
		return [...(this.rows.get(itemId)?.lines ?? [])]
	}

	clear(): void {
		this.rows.clear()
	}

	private evict(): void {
		while (this.rows.size > QUEUE_LOG_MAX_ROWS) {
			const oldest = this.rows.keys().next()
			if (oldest.done) return
			this.rows.delete(oldest.value)
		}
	}
}
