// @vitest-environment jsdom
// Every way out of the wizard ends what still loads and keeps the user's links.
import {fireEvent, render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {WizardPanel} from '@renderer/components/layout/WizardPanel.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {RESET_WIZARD_STATE} from '@renderer/store/wizard/commands.js'
import {defaultAppSettings} from '@shared/constants.js'
import type {AppApi} from '@shared/api.js'
import {fail, type Result} from '@shared/result.js'
import type {PlaylistEntry, ProbeError, ProbeResult} from '@shared/types.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'
import {ok} from '../shared/fixtures.js'

const LIST_URL = 'https://www.youtube.com/playlist?list=PLone'
const VIDEO_URLS = ['https://www.youtube.com/watch?v=aaaaaaaaaaa', 'https://www.youtube.com/watch?v=bbbbbbbbbbb']

function entry(index: number): PlaylistEntry {
	return {id: `e${index}`, url: `https://www.youtube.com/watch?v=e${index}`, title: `Video ${index}`, thumbnail: '', playlistIndex: index, videoId: `e${index}`}
}

function list(entries: PlaylistEntry[]): Extract<ProbeResult, {kind: 'playlist'}> {
	return {kind: 'playlist', extractor: 'youtube:playlist', extractorKey: 'YoutubePlaylist', webpageUrl: LIST_URL, isAudioOnlySource: false, playlistTitle: 'Playlist', playlistId: 'PLone', isMultiVideo: false, entries}
}

type ProbeAnswer = Result<ProbeResult, ProbeError>

// Holds every probe open until the test answers it.
function heldProbes(api: AppApi): ((answer: ProbeAnswer) => void)[] {
	const answers: ((answer: ProbeAnswer) => void)[] = []
	vi.mocked(api.downloads.probe).mockImplementation(() => new Promise(resolve => answers.push(resolve)))
	return answers
}

const settle = (): Promise<void> => new Promise(resolve => setTimeout(resolve, 0))

let api: AppApi

beforeEach(() => {
	window.history.replaceState(null, '', '/')
	window.platform = 'linux'
	api = buildMockAppApi()
	window.appApi = api
	const settings = defaultAppSettings('/downloads')
	useAppStore.setState({...RESET_WIZARD_STATE, initialized: true, initializing: false, queue: [], settings: {...settings, common: {...settings.common, defaultOutputDir: '/downloads'}}})
})

// Each exit as the user reaches it: the rail, Settings and Back.
const EXITS = {rail: () => useAppStore.getState().openHomeTab('queue'), settings: () => useAppStore.getState().openSettings(), header: () => useAppStore.getState().exitWizard(), back: () => useAppStore.getState().back()}

describe('the arrow in the wizard header', () => {
	it.each([
		['a playlist', {wizardStep: 'playlistItems', wizardMode: 'playlist', playlistItems: [entry(1)], selectedPlaylistItemIds: ['e1']}],
		['the save step', {wizardStep: 'confirm', wizardMode: 'playlist', playlistItems: [entry(1)], selectedPlaylistItemIds: ['e1']}],
		['an error', {wizardStep: 'error', wizardError: {kind: 'other', code: 'unknown', message: 'no'}, wizardErrorOrigin: 'formats'}]
	] as const)('leaves from %s and keeps the link', (_name, state) => {
		useAppStore.setState({...state, wizardUrl: LIST_URL} as never)
		render(<WizardPanel />)

		fireEvent.click(screen.getByTestId('wizard-header-back'))

		expect(useAppStore.getState()).toMatchObject({wizardStep: 'url', wizardUrl: LIST_URL, wizardError: null})
	})
})

describe.each(Object.entries(EXITS))('leaving a pasted batch by %s', (_name, leave) => {
	it('puts its links back into the field', () => {
		heldProbes(api)
		useAppStore.getState().startBulkUrls(VIDEO_URLS)
		expect(useAppStore.getState()).toMatchObject({wizardStep: 'playlistItems', wizardUrl: ''})

		leave()

		expect(useAppStore.getState()).toMatchObject({wizardStep: 'url', wizardUrl: VIDEO_URLS.join('\n'), bulkMetadataStatus: 'done'})
	})

	it('is not undone when a playlist of the batch arrives late', async () => {
		const answers = heldProbes(api)
		useAppStore.getState().startBulkUrls([LIST_URL, ...VIDEO_URLS])
		await settle()

		leave()
		answers[0](ok(list([entry(1), entry(2)])))
		await settle()

		expect(useAppStore.getState()).toMatchObject({wizardStep: 'url', playlistProbeLoading: false, playlistItems: []})
	})

	it('shows no error for the check it cancelled', async () => {
		const answers = heldProbes(api)
		useAppStore.getState().startBulkUrls([LIST_URL])
		await settle()

		leave()
		answers[0](fail({kind: 'other', code: 'unknown', message: 'Probe cancelled'}))
		await settle()

		expect(useAppStore.getState()).toMatchObject({wizardStep: 'url', wizardError: null})
	})
})

describe.each(Object.entries(EXITS))('leaving while something loads by %s', (_name, leave) => {
	it('ends "loading", so copied links are picked up again', () => {
		heldProbes(api)
		useAppStore.setState({wizardUrl: VIDEO_URLS[0]})
		void useAppStore.getState().submitUrl()
		expect(useAppStore.getState().formatsLoading).toBe(true)

		leave()

		expect(useAppStore.getState()).toMatchObject({wizardStep: 'url', formatsLoading: false, playlistProbeLoading: false})
	})

	it.each([
		['arrives', ok(list([entry(101), entry(102)]))],
		['fails', fail({kind: 'other', code: 'unknown', message: 'offline'})]
	] as [string, ProbeAnswer][])('is not undone when a reloaded range %s', async (_case, answer) => {
		useAppStore.setState({wizardStep: 'playlistItems', wizardMode: 'playlist', wizardUrl: LIST_URL, playlistItems: [entry(1)], selectedPlaylistItemIds: ['e1']})
		const answers = heldProbes(api)
		const reload = useAppStore.getState().reloadPlaylistWithScope({items: {kind: 'range', from: 101, to: 200}})

		leave()
		answers[0](answer)
		await reload

		expect(useAppStore.getState()).toMatchObject({wizardStep: 'url', playlistScopeReloading: false, playlistScopeError: null, playlistItems: [entry(1)]})
	})
})

it('a text typed on the home screen is never replaced by an earlier batch', () => {
	heldProbes(api)
	useAppStore.getState().startBulkUrls(VIDEO_URLS)
	useAppStore.getState().openHomeTab('queue')
	useAppStore.getState().setWizardUrl('')

	useAppStore.getState().openHomeTab('download')

	expect(useAppStore.getState().wizardUrl).toBe('')
})
