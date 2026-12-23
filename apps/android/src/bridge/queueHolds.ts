import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'

/** What a paused row waits for, when that is not simply the user. */
const HOLD_REASONS = ['network', 'storage', 'time-limit'] as const
export type HoldReason = (typeof HOLD_REASONS)[number]

/** A row of the Android queue. Without `hold`, a paused row goes on only when the user says so. */
export interface AndroidQueueRow extends QueueItem {
	hold?: HoldReason
	/** The name of the profile's folder in the save folder. Without it, files go into the save folder itself. */
	subfolder?: string
}

const HOLD_DETAILS = {storage: 'Storage access needed', connection: 'Waiting for internet connection…', wifi: 'Waiting for Wi-Fi (metered data paused)', timeLimit: 'Paused after 6-hour background limit'} as const

// Until rows had a reason, this text was the only sign of it.
const REASON_BY_DETAIL = new Map<string, HoldReason>([
	[HOLD_DETAILS.storage, 'storage'],
	[HOLD_DETAILS.connection, 'network'],
	[HOLD_DETAILS.wifi, 'network'],
	[HOLD_DETAILS.timeLimit, 'time-limit']
])

/** The row to start next: the first with high priority, else the first. */
export function nextPending(rows: readonly AndroidQueueRow[]): AndroidQueueRow | undefined {
	const waiting = rows.filter(row => row.status === QUEUE_STATUS.pending)
	return waiting.find(row => row.lane === 'priority') ?? waiting[0]
}

const isPaused = (row: QueueItem): boolean => row.status === QUEUE_STATUS.pausedActive || row.status === QUEUE_STATUS.pausedHeld

export function isHeldFor(row: AndroidQueueRow, reason: HoldReason): boolean {
	return isPaused(row) && row.hold === reason
}

/** The row without a reason that no longer applies: only a paused row has one. */
export function withValidHold(row: AndroidQueueRow): AndroidQueueRow {
	if (row.hold === undefined || isPaused(row)) return row
	const {hold: _hold, ...rest} = row
	return rest
}

/** A stored row, whose reason may be missing, from an older version, or not one of ours. */
export function withStoredHold(row: AndroidQueueRow): AndroidQueueRow {
	const stored: unknown = row.hold
	const hold = HOLD_REASONS.find(reason => reason === stored) ?? (stored === undefined && row.progressDetail ? REASON_BY_DETAIL.get(row.progressDetail) : undefined)
	const {hold: _hold, ...rest} = row
	return withValidHold(hold ? {...rest, hold} : rest)
}

function held(row: QueueItem, hold: HoldReason, progressDetail: string): AndroidQueueRow {
	return {...row, status: row.status === QUEUE_STATUS.running || row.status === QUEUE_STATUS.pausedActive ? QUEUE_STATUS.pausedActive : QUEUE_STATUS.pausedHeld, hold, progressDetail}
}

export const heldForNetwork = (row: QueueItem, detail: string): AndroidQueueRow => held(row, 'network', detail)
export const heldByTimeLimit = (row: QueueItem): AndroidQueueRow => held(row, 'time-limit', HOLD_DETAILS.timeLimit)
export const heldForStorage = (row: QueueItem, refusal: string): AndroidQueueRow => ({...held(row, 'storage', HOLD_DETAILS.storage), error: {kind: 'unknown', raw: refusal}})

/** The row paused by the user: nothing but the user resumes it. */
export function pausedByUser(row: AndroidQueueRow): AndroidQueueRow {
	const {hold, ...rest} = row
	return {...rest, status: row.status === QUEUE_STATUS.running || row.status === QUEUE_STATUS.pausedActive ? QUEUE_STATUS.pausedActive : QUEUE_STATUS.pausedHeld, progressDetail: hold ? null : row.progressDetail}
}

/** The row back in line. */
export function released(row: AndroidQueueRow): AndroidQueueRow {
	return {...row, status: QUEUE_STATUS.pending, hold: undefined, progressDetail: null, error: null}
}

/** Why nothing may be downloaded over this connection, or null. */
export function networkBlock(net: {connected: boolean; metered: boolean}, wifiOnly: boolean): string | null {
	if (!net.connected) return HOLD_DETAILS.connection
	return net.metered && wifiOnly ? HOLD_DETAILS.wifi : null
}
