import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem, QueueItemStatus} from '@shared/types.js'

/**
 * The states a download is in as far as someone looking for one cares.
 *
 * The queue keeps nine, which say how a row got where it is -- probing, held,
 * waiting on a choice. Those matter to the row; they are a poor way to find
 * something. A row is working, waiting for you, finished, broken, or stopped by
 * you.
 */
export const QUEUE_STATUS_GROUPS = ['all', 'active', 'paused', 'done', 'error', 'cancelled'] as const
export type QueueStatusGroup = (typeof QUEUE_STATUS_GROUPS)[number]

const GROUP_OF: Record<QueueItemStatus, Exclude<QueueStatusGroup, 'all'>> = {
	[QUEUE_STATUS.probing]: 'active',
	[QUEUE_STATUS.pending]: 'active',
	[QUEUE_STATUS.running]: 'active',
	// Waiting on an answer, like a paused row: it is yours to move, not the app's.
	[QUEUE_STATUS.needsChoice]: 'paused',
	[QUEUE_STATUS.pausedHeld]: 'paused',
	[QUEUE_STATUS.pausedActive]: 'paused',
	[QUEUE_STATUS.done]: 'done',
	[QUEUE_STATUS.error]: 'error',
	[QUEUE_STATUS.cancelled]: 'cancelled'
}

export function queueStatusGroup(status: QueueItemStatus): Exclude<QueueStatusGroup, 'all'> {
	return GROUP_OF[status]
}

export const QUEUE_MEDIA_KINDS = ['all', 'video', 'audio', 'subtitles'] as const
export type QueueMediaKind = (typeof QUEUE_MEDIA_KINDS)[number]

/**
 * What a row will put on disk, read from the job that was prepared for it.
 * A row still being probed has no job yet, so it answers to no kind but `all`.
 */
export function queueMediaKind(item: QueueItem): Exclude<QueueMediaKind, 'all'> | null {
	const job = item.job
	if (job.kind === 'audio-convert') return 'audio'
	if (job.kind === 'subtitle-only') return 'subtitles'
	if (job.kind === 'ranged-format') return job.intent.kind === 'audio-only' ? 'audio' : 'video'
	if (job.kind === 'single-format') return 'video'
	return null
}

/** The host a row came from, for the site filter. Empty when the URL says nothing. */
export function queueItemSite(item: QueueItem): string {
	try {
		return new URL(item.url).hostname.replace(/^www\./, '')
	} catch {
		return ''
	}
}

/** Every site in the queue, once each, in the order a list should read. */
export function queueSites(queue: readonly QueueItem[]): string[] {
	return [...new Set(queue.map(queueItemSite).filter(site => site !== ''))].sort((a, b) => a.localeCompare(b))
}

export interface QueueSearchFilters {
	group: QueueStatusGroup
	media: QueueMediaKind
	site: string
	search: string
}

export const EMPTY_QUEUE_FILTERS: QueueSearchFilters = {group: 'all', media: 'all', site: 'all', search: ''}

export function queueFiltersAreEmpty(filters: QueueSearchFilters): boolean {
	return filters.group === 'all' && filters.media === 'all' && filters.site === 'all' && filters.search.trim() === ''
}

function matchesSearch(item: QueueItem, search: string): boolean {
	const needle = search.trim().toLowerCase()
	if (needle === '') return true
	return [item.title, item.url, item.formatLabel, item.outputDir, queueItemSite(item)].some(field => field.toLowerCase().includes(needle))
}

/** The rows a set of filters leaves, in the order they were given. */
export function filterQueue(queue: readonly QueueItem[], filters: QueueSearchFilters): QueueItem[] {
	return queue.filter(item => {
		if (filters.group !== 'all' && queueStatusGroup(item.status) !== filters.group) return false
		if (filters.media !== 'all' && queueMediaKind(item) !== filters.media) return false
		if (filters.site !== 'all' && queueItemSite(item) !== filters.site) return false
		return matchesSearch(item, filters.search)
	})
}

/** How many rows each status pill stands for, counted before the pills filter. */
export function queueGroupCounts(queue: readonly QueueItem[]): Record<QueueStatusGroup, number> {
	const counts: Record<QueueStatusGroup, number> = {all: queue.length, active: 0, paused: 0, done: 0, error: 0, cancelled: 0}
	for (const item of queue) counts[queueStatusGroup(item.status)] += 1
	return counts
}
