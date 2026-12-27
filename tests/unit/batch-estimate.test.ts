// @vitest-environment node
import {describe, expect, it} from 'vite-plus/test'
import {estimateBatchSizeBytes} from '@renderer/store/wizard/batchEstimate.js'
import {DEFAULT_DOWNLOAD_PROFILES_PREFS} from '@shared/downloadProfiles.js'
import {buildAppSettings} from '../shared/settingsFixtures.js'

const SETTINGS = buildAppSettings({profiles: DEFAULT_DOWNLOAD_PROFILES_PREFS})

describe('estimateBatchSizeBytes', () => {
	it('returns null when nothing is selected', () => {
		const size = estimateBatchSizeBytes({
			playlistItems: [{id: '1', url: 'https://example.com/1', title: 'Track 1', thumbnail: '', playlistIndex: 1, videoId: '1', duration: 200}],
			selectedPlaylistItemIds: [],
			removedPlaylistItemIds: [],
			playlistSelection: {kind: 'video', tier: '1080', codec: 'best'},
			multiProfileMode: false,
			playlistProfileAssignments: {},
			settings: SETTINGS,
			reviewPinnedProfile: null
		})
		expect(size).toBeNull()
	})

	it('returns null until what to download is chosen, not a size of zero', () => {
		const size = estimateBatchSizeBytes({
			playlistItems: [{id: '1', url: 'https://example.com/1', title: 'Track 1', thumbnail: '', playlistIndex: 1, videoId: '1', duration: 200}],
			selectedPlaylistItemIds: ['1'],
			removedPlaylistItemIds: [],
			playlistSelection: null,
			multiProfileMode: false,
			playlistProfileAssignments: {},
			settings: SETTINGS,
			reviewPinnedProfile: null
		})
		expect(size).toBeNull()
	})

	it('computes larger estimates for video than audio and smallest for subtitles', () => {
		const base = {playlistItems: [{id: '1', url: 'https://example.com/1', title: 'Track 1', thumbnail: '', playlistIndex: 1, videoId: '1', duration: 200}], selectedPlaylistItemIds: ['1'], removedPlaylistItemIds: [], multiProfileMode: false, playlistProfileAssignments: {}, settings: SETTINGS, reviewPinnedProfile: null}
		const videoBytes = estimateBatchSizeBytes({...base, playlistSelection: {kind: 'video', tier: '1080', codec: 'best'}}) ?? 0
		const audioBytes = estimateBatchSizeBytes({...base, playlistSelection: {kind: 'audio', format: 'mp3', bitrateKbps: 192}}) ?? 0
		const subtitleBytes = estimateBatchSizeBytes({...base, playlistSelection: {kind: 'subtitles', languages: ['en'], source: 'manual-first', mode: 'sidecar', format: 'srt'}}) ?? 0

		expect(videoBytes).toBeGreaterThan(audioBytes)
		expect(audioBytes).toBeGreaterThan(subtitleBytes)
	})

	it('sums heterogeneous profile estimates in multiProfileMode', () => {
		const size = estimateBatchSizeBytes({
			playlistItems: [
				{id: '1', url: 'https://example.com/1', title: 'Track 1', thumbnail: '', playlistIndex: 1, videoId: '1', duration: 100},
				{id: '2', url: 'https://example.com/2', title: 'Track 2', thumbnail: '', playlistIndex: 2, videoId: '2', duration: 100}
			],
			selectedPlaylistItemIds: ['1', '2'],
			removedPlaylistItemIds: [],
			playlistSelection: null,
			multiProfileMode: true,
			playlistProfileAssignments: {'2': {kind: 'builtin', id: 'audio-only'}},
			settings: SETTINGS,
			reviewPinnedProfile: null
		})
		expect(size).not.toBeNull()
		expect(size!).toBeGreaterThan(0)
	})
})
