import {readFileSync} from 'node:fs'
import path from 'node:path'
import {beforeEach, describe, expect, it} from 'vite-plus/test'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {inferMimeTypeFromPath, parseFinishedDownload, rowAfterResult} from '../src/bridge/downloadResults.js'
import {readPersistedQueue, savePersistedQueue} from '../src/bridge/queueStorage.js'

const validRow = (id: string): QueueItem => ({
	id,
	url: `https://www.youtube.com/watch?v=${id}`,
	title: `Video ${id}`,
	thumbnail: '',
	outputDir: 'Downloads/Creelbox',
	formatLabel: 'Up to 1080p',
	status: QUEUE_STATUS.pending,
	lane: 'normal',
	progressPercent: 0,
	progressDetail: null,
	lastStatus: null,
	error: null,
	addedAt: '2026-12-25T00:00:00.000Z',
	finishedAt: null,
	writeM3u: false,
	retryCount: 0,
	artifacts: [],
	job: {
		kind: 'ranged-format',
		extractor: 'generic',
		extractorKey: 'Generic',
		intent: {kind: 'video-audio', goal: 'best-picture', tier: '1080', fileType: 'auto', audio: {native: {kind: 'default'}}},
		filenameTemplate: '%(title)s.%(ext)s',
		sponsorBlock: {mode: 'off'},
		embed: {chapters: false, metadata: false, thumbnail: false, description: false, thumbnailSidecar: false}
	}
})

describe('IMP-042 honest bridge results & validated storage', () => {
	beforeEach(() => {
		localStorage.clear()
	})

	it('persists a versioned envelope and drops 1 corrupt row while keeping 2 valid rows (M-262)', () => {
		savePersistedQueue([validRow('good-1'), validRow('good-2')])
		const raw = JSON.parse(localStorage.getItem('creelbox:android:queue:v1') ?? '{}') as Record<string, unknown>
		expect(raw.version).toBe(1)
		expect(Array.isArray(raw.items)).toBe(true)

		localStorage.setItem('creelbox:android:queue:v1', JSON.stringify([validRow('good-1'), {notARow: true}, validRow('good-2')]))
		const loaded = readPersistedQueue()
		expect(loaded?.map(r => r.id)).toEqual(['good-1', 'good-2'])
	})

	it('preserves mimeType, fellBack, subtitlesFailed, and height and notes SAF fallback on the row (M-078, M-271)', () => {
		const parsed = parseFinishedDownload({ok: true, jobId: 'good-1', runId: 'run-1', savedUri: 'content://media/external/downloads/1', savedPath: 'Download/Creelbox/clip.mp4', filename: 'clip.mp4', mimeType: 'video/mp4', fileSize: 1024, fellBack: true, subtitlesFailed: true, height: 1080, finishedAt: 1700000000000})
		expect(parsed?.mimeType).toBe('video/mp4')
		expect(parsed?.fellBack).toBe(true)
		expect(parsed?.subtitlesFailed).toBe(true)
		expect(parsed?.height).toBe(1080)

		const next = parsed ? rowAfterResult(validRow('good-1'), parsed, 'Downloads/Creelbox') : null
		expect(next?.status).toBe(QUEUE_STATUS.done)
		expect(next?.progressDetail).toMatch(/Downloads/i)
		// The row names the folder the file is really in, not the one that was chosen.
		const elsewhere = parsed ? rowAfterResult(validRow('good-1'), parsed, 'SD card/Films') : null
		expect(elsewhere?.outputDir).toBe('Downloads/Creelbox')
	})

	it('infers mimeType from saved path extension for Open File (M-267)', () => {
		expect(inferMimeTypeFromPath('file:///storage/emulated/0/Download/Creelbox/a%20b.mp4')).toBe('video/mp4')
		expect(inferMimeTypeFromPath('content://saved/video.mkv')).toBe('video/x-matroska')
		expect(inferMimeTypeFromPath('content://saved/song.mp3')).toBe('audio/mpeg')
		expect(inferMimeTypeFromPath('content://saved/1')).toBe('*/*')
	})

	it('wires pruneOrphanStaging on startup after queue snapshot while protecting active jobs (M-254)', () => {
		const appSource = readFileSync(path.resolve(import.meta.dirname, '../src/AndroidApp.tsx'), 'utf8')
		expect(appSource).toContain('CreelboxEngine.pruneOrphanStaging?.({activeJobIds})')
		expect(appSource).toContain('item.status !== QUEUE_STATUS.done && item.status !== QUEUE_STATUS.cancelled')
	})
})
