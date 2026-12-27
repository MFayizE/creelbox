import {describe, expect, it} from 'vite-plus/test'
import {EMPTY_QUEUE_FILTERS, filterQueue, queueFiltersAreEmpty, queueGroupCounts, queueItemSite, queueMediaKind, queueSites, queueStatusGroup} from '@renderer/components/queue/queueFiltering.js'
import type {PreparedJob, QueueItem} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'

const SB_OFF = {mode: 'off'} as const
const EMBED_OFF = {chapters: false, metadata: false, thumbnail: false, description: false, thumbnailSidecar: false}
const AUDIO_JOB: PreparedJob = {kind: 'audio-convert', extractor: 'youtube', extractorKey: 'Youtube', audioConvert: {target: 'best'}, sponsorBlock: SB_OFF, embed: EMBED_OFF}
const SUBS_JOB: PreparedJob = {kind: 'subtitle-only', extractor: 'youtube', extractorKey: 'Youtube', subtitles: {request: {kind: 'tracks', tracks: [{key: 'en', auto: false}]}, mode: 'sidecar', format: 'srt'}}
const PROBING_JOB: PreparedJob = {kind: 'unresolved', extractor: '', extractorKey: ''}

function at(url: string, overrides: Partial<QueueItem> = {}): QueueItem {
	return makeItem({id: url, status: 'done', url, ...overrides})
}

describe('the states a download is in', () => {
	// The queue keeps nine statuses; someone looking for a row cares about far fewer.
	it('reads all nine queue statuses as working, waiting, finished, broken or stopped', () => {
		expect(queueStatusGroup('probing')).toBe('active')
		expect(queueStatusGroup('pending')).toBe('active')
		expect(queueStatusGroup('running')).toBe('active')
		expect(queueStatusGroup('paused-held')).toBe('paused')
		expect(queueStatusGroup('paused-active')).toBe('paused')
		// Waiting on an answer is the user's move to make, like a paused row.
		expect(queueStatusGroup('needs-choice')).toBe('paused')
		expect(queueStatusGroup('done')).toBe('done')
		// Counted as completed, a stopped download would claim files it never made.
		expect(queueStatusGroup('cancelled')).toBe('cancelled')
		expect(queueStatusGroup('error')).toBe('error')
	})

	it('counts every row under exactly one pill', () => {
		const queue = [makeItem({id: 'a', status: 'running'}), makeItem({id: 'b', status: 'paused-held'}), makeItem({id: 'c', status: 'done'}), makeItem({id: 'd', status: 'cancelled'}), makeItem({id: 'e', status: 'error'})]
		const counts = queueGroupCounts(queue)
		expect(counts).toEqual({all: 5, active: 1, paused: 1, done: 1, error: 1, cancelled: 1})
		expect(counts.active + counts.paused + counts.done + counts.error + counts.cancelled).toBe(counts.all)
	})
})

describe('what a row will put on disk', () => {
	it('reads the kind from the job prepared for the row', () => {
		expect(queueMediaKind(makeItem({id: 'v', status: 'done'}))).toBe('video')
		expect(queueMediaKind(makeItem({id: 'a', status: 'done', job: AUDIO_JOB}))).toBe('audio')
		expect(queueMediaKind(makeItem({id: 's', status: 'done', job: SUBS_JOB}))).toBe('subtitles')
	})

	it('claims no kind for a row still being probed', () => {
		// A placeholder row carries the probe mode it was submitted with.
		expect(queueMediaKind(makeItem({id: 'p', status: 'probing', job: PROBING_JOB, probeMode: 'video'}))).toBeNull()
	})
})

describe('the site a row came from', () => {
	it('drops the www, which is not a different site', () => {
		expect(queueItemSite(at('https://www.youtube.com/watch?v=1'))).toBe('youtube.com')
	})

	it('says nothing when the address does not parse', () => {
		expect(queueItemSite({...at('https://example.com/1'), url: 'not a url'})).toBe('')
	})

	it('lists each site once, in reading order, leaving out the unreadable', () => {
		expect(queueSites([at('https://vimeo.com/1'), at('https://www.youtube.com/watch?v=1'), at('https://youtube.com/watch?v=2'), {...at('https://example.com/2'), url: 'nonsense'}])).toEqual(['vimeo.com', 'youtube.com'])
	})
})

describe('filtering the queue', () => {
	const queue = [
		makeItem({id: 'running-video', status: 'running', title: 'Nordic reel', url: 'https://vimeo.com/892410231'}),
		makeItem({id: 'done-audio', status: 'done', title: 'Berlin modular set', url: 'https://soundcloud.com/klangwerk/set', job: AUDIO_JOB}),
		makeItem({id: 'failed-video', status: 'error', title: 'Keynote', url: 'https://www.youtube.com/watch?v=k', formatLabel: '4K UHD'})
	]

	it('keeps everything when nothing is asked of it', () => {
		expect(filterQueue(queue, EMPTY_QUEUE_FILTERS).map(item => item.id)).toEqual(['running-video', 'done-audio', 'failed-video'])
		expect(queueFiltersAreEmpty(EMPTY_QUEUE_FILTERS)).toBe(true)
	})

	it('narrows by state, by kind and by site', () => {
		expect(filterQueue(queue, {...EMPTY_QUEUE_FILTERS, group: 'error'}).map(item => item.id)).toEqual(['failed-video'])
		expect(filterQueue(queue, {...EMPTY_QUEUE_FILTERS, media: 'audio'}).map(item => item.id)).toEqual(['done-audio'])
		expect(filterQueue(queue, {...EMPTY_QUEUE_FILTERS, site: 'vimeo.com'}).map(item => item.id)).toEqual(['running-video'])
	})

	it('searches the title, the address, the format and where it is saved', () => {
		expect(filterQueue(queue, {...EMPTY_QUEUE_FILTERS, search: 'nordic'}).map(item => item.id)).toEqual(['running-video'])
		expect(filterQueue(queue, {...EMPTY_QUEUE_FILTERS, search: 'soundcloud'}).map(item => item.id)).toEqual(['done-audio'])
		expect(filterQueue(queue, {...EMPTY_QUEUE_FILTERS, search: '4k uhd'}).map(item => item.id)).toEqual(['failed-video'])
		expect(filterQueue(queue, {...EMPTY_QUEUE_FILTERS, search: '/tmp'}).map(item => item.id)).toHaveLength(3)
	})

	it('ignores the case and the space around what was typed', () => {
		expect(filterQueue(queue, {...EMPTY_QUEUE_FILTERS, search: '  BERLIN  '}).map(item => item.id)).toEqual(['done-audio'])
	})

	it('asks every filter at once, not whichever was set last', () => {
		expect(filterQueue(queue, {group: 'done', media: 'audio', site: 'soundcloud.com', search: 'berlin'}).map(item => item.id)).toEqual(['done-audio'])
		expect(filterQueue(queue, {group: 'error', media: 'audio', site: 'all', search: ''})).toEqual([])
	})
})
