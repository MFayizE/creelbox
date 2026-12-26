// The scheduler's log line. Rows can wait for their site for an hour, and the
// queue is planned again on every change meanwhile: a line each time would push
// everything useful out of the log. So a pass that starts something is always
// written, and one that only finds rows waiting is written once, until other
// rows wait or they wait for another time.

import log from 'electron-log/main.js'

const logger = log.scope('queue')

const HELD_SAMPLE = 3

interface QueueSchedulePass {
	spawned: string[]
	// Waiting for their site, in queue order, and when the first of them may start.
	held: string[]
	heldUntil: number | null
	// A row waits for the pause between two downloads, until this time.
	armSleep: boolean
	sleepUntil: number
	activeCount: number
	normalRunning: number
	normalCap: number
	ceiling: number
}

export class QueueScheduleLog {
	private lastWait = ''

	record({spawned, held, heldUntil, armSleep, sleepUntil, ...lanes}: QueueSchedulePass, snapshot: () => Record<string, number>): void {
		const wait = armSleep || held.length > 0 ? JSON.stringify([held, heldUntil, armSleep && sleepUntil]) : ''
		const changed = wait !== this.lastWait
		this.lastWait = wait
		if (spawned.length === 0 && (wait === '' || !changed)) return
		logger.info('recomputeSchedule', {spawned, ...lanes, sleepUntil, armSleep, siteHeldCount: held.length, siteHeldSample: held.slice(0, HELD_SAMPLE), siteHoldUntil: heldUntil === null ? null : new Date(heldUntil).toISOString(), snapshot: snapshot()})
	}
}
