import {readdirSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {cleanup, render, screen} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import {parseNativeProbeJson} from '../src/bridge/androidEnginePlugin.js'
import {InteractiveSheet, resolveEnglishSubtitleLangs} from '../src/ui/InteractiveSheet.js'
import {formatPlaylistTruncationNotice} from '../src/ui/playlistUtils.js'

afterEach(cleanup)

const PROBE_SOURCES_DIR = path.resolve(import.meta.dirname, '../../../src/renderer/src/dev/probeSources')

function makeEntries(count: number) {
	return Array.from({length: count}, (_, i) => ({id: `v${i + 1}`, videoId: `v${i + 1}`, title: `Video ${i + 1}`, url: `https://www.youtube.com/watch?v=v${i + 1}`, thumbnail: '', playlistIndex: i + 1}))
}

describe('M-092 playlist truncation end-to-end', () => {
	it('formats truncation notices with and without totalCount', () => {
		expect(formatPlaylistTruncationNotice(200, 350)).toBe('Showing first 200 of 350 videos')
		expect(formatPlaylistTruncationNotice(200)).toBe('Showing first 200 videos (playlist was cut at 200)')
	})

	it('parseNativeProbeJson preserves truncated and totalCount', () => {
		const res = parseNativeProbeJson(
			JSON.stringify({ok: true, kind: 'playlist', extractor: 'youtube:tab', extractorKey: 'YoutubeTab', webpageUrl: 'https://www.youtube.com/playlist?list=PL1', playlistId: 'PL1', playlistTitle: 'Big List', truncated: true, totalCount: 350, entries: makeEntries(200)}),
			'https://www.youtube.com/playlist?list=PL1'
		)
		expect(res.ok).toBe(true)
		if (res.ok && res.data.kind === 'playlist') {
			expect(res.data.truncated).toBe(true)
			expect(res.data.totalCount).toBe(350)
		}

		const small = parseNativeProbeJson(
			JSON.stringify({ok: true, kind: 'playlist', extractor: 'youtube:tab', extractorKey: 'YoutubeTab', webpageUrl: 'https://www.youtube.com/playlist?list=PL2', playlistId: 'PL2', playlistTitle: 'Small List', truncated: false, totalCount: 2, entries: makeEntries(2)}),
			'https://www.youtube.com/playlist?list=PL2'
		)
		expect(small.ok).toBe(true)
		if (small.ok && small.data.kind === 'playlist') {
			expect(small.data.truncated).toBeUndefined()
			expect(small.data.totalCount).toBe(2)
		}
	})

	it('InteractiveSheet renders a visible truncation notice for cut playlists', async () => {
		const probe = {kind: 'playlist' as const, extractor: 'youtube:tab', extractorKey: 'YoutubeTab', webpageUrl: 'https://www.youtube.com/playlist?list=PL1', isAudioOnlySource: false, isMultiVideo: false, playlistId: 'PL1', playlistTitle: 'Big List', entries: makeEntries(200), truncated: true, totalCount: 350}
		render(<InteractiveSheet url={probe.webpageUrl} initialProbe={probe} defaultOpt="best" defaultTier="1080" defaultAudioOnly={false} saveFolderLabel="Downloads/Creelbox" renderError={() => null} onClose={vi.fn()} onQueue={vi.fn()} />)
		expect(await screen.findByText('Showing first 200 of 350 videos')).toBeTruthy()
	})
})

describe('M-137 probeSources fixture parity', () => {
	it('parses every real recorded fixture in src/renderer/src/dev/probeSources', () => {
		const files = readdirSync(PROBE_SOURCES_DIR)
			.filter(f => f.endsWith('.json'))
			.sort()
		expect(files.length).toBeGreaterThanOrEqual(20)
		for (const file of files) {
			const raw = JSON.parse(readFileSync(path.join(PROBE_SOURCES_DIR, file), 'utf8')) as {
				info: {
					id?: string
					title?: string
					thumbnail?: string
					duration?: number
					webpage_url?: string
					extractor?: string
					extractor_key?: string
					is_live?: boolean
					has_drm?: boolean
					formats?: Array<{format_id?: string; ext?: string; vcodec?: string; acodec?: string; height?: number; width?: number; filesize?: number; filesize_approx?: number; tbr?: number; fps?: number}>
					subtitles?: Record<string, Array<{ext: string; name?: string}>>
					automatic_captions?: Record<string, Array<{ext: string; name?: string}>>
				}
			}
			const info = raw.info
			const formats = (info.formats ?? []).map(f => ({
				formatId: String(f.format_id ?? ''),
				ext: String(f.ext ?? ''),
				label: String(f.format_id ?? ''),
				resolution: '',
				hasVideo: f.vcodec !== 'none',
				hasAudio: f.acodec !== 'none',
				width: f.width,
				height: f.height,
				filesize: f.filesize ?? f.filesize_approx,
				tbr: f.tbr,
				fps: f.fps
			}))
			const hasAnyVideo = formats.some(f => f.hasVideo)
			const parsed = parseNativeProbeJson(
				JSON.stringify({
					ok: true,
					kind: 'video',
					extractor: info.extractor ?? 'generic',
					extractorKey: info.extractor_key ?? info.extractor ?? 'generic',
					webpageUrl: info.webpage_url ?? 'https://example.test/v',
					isAudioOnlySource: !hasAnyVideo && formats.length > 0,
					videoId: info.id ?? null,
					title: info.title ?? 'Untitled',
					thumbnail: info.thumbnail ?? '',
					duration: typeof info.duration === 'number' ? Math.round(info.duration) : undefined,
					isLive: Boolean(info.is_live),
					hasDrm: Boolean(info.has_drm),
					formats,
					subtitles: info.subtitles ?? {},
					automaticCaptions: info.automatic_captions ?? {},
					chapters: []
				}),
				info.webpage_url ?? 'https://example.test/v'
			)
			expect(parsed.ok, `${file} failed parseNativeProbeJson`).toBe(true)
			if (parsed.ok && parsed.data.kind === 'video') {
				if (file === 'soundcloud.json') {
					expect(parsed.data.isAudioOnlySource).toBe(true)
				}
				const langs = resolveEnglishSubtitleLangs(parsed.data)
				expect(langs.length).toBeGreaterThanOrEqual(1)
			}
		}
	})
})
