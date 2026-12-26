// Which rows hold a slot. Pure, so the rule sits in one place.
//
//   - `active` is held against the ceiling. It mirrors the jobs DownloadService
//     counts itself: every running row, and every start still awaited, even one
//     whose row was paused, cancelled or removed meanwhile. Its job lives until
//     the start returns, and a start past the ceiling would be refused, which
//     would fail the row.
//   - `normal` is held against the normal lane's limit: what the user still
//     wants running. A row paused or cancelled while it starts gives its place
//     to the next one at once.
//
// A row is counted once, whether it runs, starts, or (between the change that
// settles a start and the end of that start) both. A paused row holds nothing.

import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'

export function countQueueSlots(items: readonly QueueItem[], spawning: ReadonlySet<string>): {active: number; normal: number} {
	let active = spawning.size
	let normal = 0
	for (const item of items) {
		const starting = spawning.has(item.id)
		const running = item.status === QUEUE_STATUS.running
		if (!running && !starting) continue
		if (running && !starting) active++
		// Its start already came back, without a job.
		else if (item.status === QUEUE_STATUS.error) active--
		// `paused-active` and starting: a resume that starts the row afresh.
		const wanted = running || item.status === QUEUE_STATUS.pending || item.status === QUEUE_STATUS.pausedActive
		if (wanted && item.lane === 'normal') normal++
	}
	return {active, normal}
}
