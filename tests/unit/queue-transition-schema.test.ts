// Every row a legal transition produces must be one QueueStore can save: the
// state machine and the row's schema live in two files, and a row only one of
// them accepts is a row the queue file refuses.

import {describe, expect, it} from 'vite-plus/test'
import {illegalTransition, transition, type QueueEvent} from '@shared/queueTransition.js'
import {queueItemSchema} from '@shared/queueItemSchema.js'
import {queueItemStatusSchema} from '@shared/schemas.js'
import type {QueueItem, QueueItemStatus, QueueResumeContext} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'

const TEMP_DIR = '/tmp/.creelbox-temp/partial'
const AT = '2026-01-01T00:00:00.000Z'
const NETWORK_ERROR = {kind: 'network' as const, raw: 'read reset'}
const RESUME: QueueResumeContext = {kind: 'media-retry', tempDir: TEMP_DIR, reason: 'media-transfer', failureKind: 'network'}
const PLACEHOLDER: Pick<QueueItem, 'job' | 'probeMode'> = {job: {kind: 'unresolved', extractor: '', extractorKey: ''}, probeMode: 'video'}
const LIST_CHOICE = {kind: 'list-size' as const, loaded: 12, capped: false}

const waitingForRetry = (): QueueItem => makeItem({id: 'r', status: 'pending', resumeContext: RESUME})
const heldRetry = (): QueueItem => transition(waitingForRetry(), {kind: 'paused-held'})

// Keyed by status and by event kind, so a new one of either does not compile
// until it has a row or a payload here.
const ROWS: Record<QueueItemStatus, Record<string, () => QueueItem>> = {
	probing: {placeholder: () => makeItem({id: 'r', status: 'probing', ...PLACEHOLDER})},
	'needs-choice': {placeholder: () => makeItem({id: 'r', status: 'needs-choice', ...PLACEHOLDER, choice: LIST_CHOICE})},
	pending: {fresh: () => makeItem({id: 'r', status: 'pending'}), retry: waitingForRetry, 'naming a parked job': () => makeItem({id: 'r', status: 'pending', lastJobId: 'job-0', tempDir: TEMP_DIR})},
	running: {downloading: () => makeItem({id: 'r', status: 'running', lastJobId: 'job-0', progressPercent: 40, progressDetail: '1 MiB/s'}), 'with tempDir': () => makeItem({id: 'r', status: 'running', lastJobId: 'job-0', tempDir: TEMP_DIR, progressPercent: 40, progressDetail: '1 MiB/s'})},
	'paused-held': {fresh: () => makeItem({id: 'r', status: 'paused-held'}), retry: heldRetry},
	'paused-active': {downloading: () => makeItem({id: 'r', status: 'paused-active', lastJobId: 'job-0', tempDir: TEMP_DIR}), 'retry, was starting': () => ({...heldRetry(), status: 'paused-active', lastJobId: 'job-0', tempDir: TEMP_DIR})},
	done: {finished: () => makeItem({id: 'r', status: 'done', progressPercent: 100, finishedAt: AT})},
	error: {plain: () => makeItem({id: 'r', status: 'error', error: NETWORK_ERROR}), resumable: () => makeItem({id: 'r', status: 'error', error: NETWORK_ERROR, resumeContext: RESUME}), 'failed probe': () => makeItem({id: 'r', status: 'error', ...PLACEHOLDER, error: NETWORK_ERROR})},
	cancelled: {plain: () => makeItem({id: 'r', status: 'cancelled'})}
}

const EVENTS: Record<QueueEvent['kind'], QueueEvent[]> = {
	started: [{kind: 'started', lastJobId: 'job-1'}],
	progress: [{kind: 'progress', percent: 47, detail: '2 MiB/s'}],
	// A job that continues a resume context runs in that context's folder.
	'paused-active': [{kind: 'paused-active'}, {kind: 'paused-active', tempDir: TEMP_DIR}],
	'paused-held': [{kind: 'paused-held'}],
	resumed: [{kind: 'resumed'}],
	failed: [
		{kind: 'failed', error: {kind: 'unknown', raw: 'boom'}},
		{kind: 'failed', error: NETWORK_ERROR, resumeContext: RESUME, lastStatusKey: 'ytdlpProcessError'}
	],
	'probe-failed': [{kind: 'probe-failed', error: NETWORK_ERROR, auth: 'exploreSession'}],
	'needs-choice': [{kind: 'needs-choice', choice: LIST_CHOICE, title: 'A list'}],
	'probe-restarted': [{kind: 'probe-restarted', probeMode: 'playlist'}],
	completed: [{kind: 'completed', finishedAt: AT, lastStatusKey: 'complete'}],
	cancelled: [{kind: 'cancelled'}],
	'retry-reset': [{kind: 'retry-reset'}]
}

const ALL_ROWS = queueItemStatusSchema.options.flatMap(status => Object.entries(ROWS[status]).map(([name, row]) => ({title: `${status} (${name})`, row})))
const CASES = ALL_ROWS.flatMap(({title, row}) => Object.values(EVENTS).flatMap(events => events.map((evt, n) => ({title: `${title} + ${evt.kind}${n > 0 ? ' with details' : ''}`, row, evt}))))
const LEGAL = CASES.filter(({row, evt}) => illegalTransition(row(), evt) === null)

// Cancel and Remove take a live placeholder out of the queue, and saving leaves
// every cancelled row out, so a cancelled placeholder never reaches the schema.
function isCancelledPlaceholder({row, evt}: (typeof CASES)[number]): boolean {
	return evt.kind === 'cancelled' && row().job.kind === 'unresolved'
}

describe('queue transitions and the row schema agree', () => {
	it.each(ALL_ROWS)('starts from a row that can be saved: $title', ({row}) => {
		expect(queueItemSchema.safeParse(row()).error?.issues ?? []).toEqual([])
	})

	it.each(LEGAL.filter(c => !isCancelledPlaceholder(c)))('$title gives a row that can be saved', ({row, evt}) => {
		const result = queueItemSchema.safeParse(transition(row(), evt))
		expect(result.error?.issues ?? []).toEqual([])
	})

	it('keeps the partial files of a retry that is paused, held or already starting', () => {
		for (const row of [waitingForRetry, heldRetry]) {
			expect(transition(row(), {kind: 'paused-held'}).resumeContext).toEqual(RESUME)
		}
		expect(transition(heldRetry(), {kind: 'retry-reset'}).resumeContext).toEqual(RESUME)
	})

	it.each([ROWS.error['failed probe'], () => transition(ROWS.error['failed probe'](), {kind: 'cancelled'})])('never resets a row that has no job to pending', row => {
		expect(illegalTransition(row(), {kind: 'retry-reset'})).toBeTruthy()
	})
})
