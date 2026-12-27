// @vitest-environment jsdom
// What the list of a playlist or batch shows is what its actions and the queue take.
import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {StatusStrip} from '@renderer/components/layout/StatusStrip.js'
import {StepPlaylistItems} from '@renderer/components/wizard/StepPlaylistItems.js'
import {WizardSummaryContent} from '@renderer/components/wizard/WizardSummary.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {RESET_WIZARD_STATE} from '@renderer/store/wizard/commands.js'
import {defaultAppSettings} from '@shared/constants.js'
import type {AppApi} from '@shared/api.js'
import type {PlaylistEntry, QueueItem} from '@shared/types.js'
import {setupUser} from '../helpers/userEvent.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

vi.mock('@tanstack/react-virtual', () => ({useVirtualizer: ({count}: {count: number}) => ({getTotalSize: () => count * 56, getVirtualItems: () => Array.from({length: count}, (_, index) => ({index, key: index, size: 56, start: index * 56})), measureElement: () => undefined})}))

function entry(index: number, title: string, duration: number): PlaylistEntry {
	return {id: `e${index}`, url: `https://www.youtube.com/watch?v=video00000${index}`, title, thumbnail: '', playlistIndex: index, videoId: `video00000${index}`, duration}
}

const ENTRIES = [entry(1, 'Live one', 300), entry(2, 'Studio', 100), entry(3, 'Live two', 200)]

let api: AppApi

beforeEach(() => {
	window.platform = 'linux'
	api = buildMockAppApi()
	window.appApi = api
	const settings = defaultAppSettings('/downloads')
	useAppStore.setState({
		...RESET_WIZARD_STATE,
		initialized: true,
		initializing: false,
		settings: {...settings, common: {...settings.common, defaultOutputDir: '/downloads'}},
		wizardOutputDir: '/downloads',
		wizardStep: 'playlistItems',
		wizardMode: 'playlist',
		wizardUrl: 'https://www.youtube.com/playlist?list=PLtest',
		wizardExtractor: 'youtube:tab',
		playlistItems: ENTRIES,
		selectedPlaylistItemIds: ENTRIES.map(item => item.id),
		playlistTitle: 'Playlist',
		playlistSelection: {kind: 'video', tier: 'best', codec: 'best'},
		queue: [],
		isSubmittingToQueue: false
	} as never)
})

const selected = (): string[] => useAppStore.getState().selectedPlaylistItemIds
async function search(text: string): Promise<void> {
	await setupUser().type(screen.getByTestId('playlist-search-input'), text)
}

function queued(): QueueItem[] {
	return vi.mocked(api.queue.cmd.add).mock.calls.flatMap(call => call[0])
}

// Picks a profile for one video on the list itself, as the user does.
async function pickProfile(itemId: string, name: string): Promise<void> {
	fireEvent.click(screen.getByTestId(`inline-profile-${itemId}`))
	const option = await screen.findByRole('option', {name})
	fireEvent.pointerDown(option)
	fireEvent.click(option)
}

describe('"Queue now" beside the list', () => {
	it('uses the profile picked for one video', async () => {
		render(
			<>
				<StepPlaylistItems />
				<WizardSummaryContent />
			</>
		)
		fireEvent.click(screen.getByTestId('toggle-inline-profiles'))
		await pickProfile('e1', 'Audio only')
		await waitFor(() => expect(useAppStore.getState().playlistProfileAssignments).toEqual({e1: {kind: 'builtin', id: 'audio-only'}}))

		fireEvent.click(screen.getByTestId('blueprint-queue-now'))

		await waitFor(() => expect(queued()).toHaveLength(3))
		const [first, second, third] = queued().map(item => item.formatLabel)
		expect(first).toMatch(/audio/i)
		expect(second).not.toMatch(/audio/i)
		expect(third).toBe(second)
	})

	it('goes back to the one preset once the pickers are switched off or the video is removed', async () => {
		render(<StepPlaylistItems />)
		const toggle = screen.getByTestId('toggle-inline-profiles')
		fireEvent.click(toggle)
		await pickProfile('e1', 'Audio only')
		await waitFor(() => expect(useAppStore.getState().multiProfileMode).toBe(true))

		fireEvent.click(toggle)
		expect(useAppStore.getState().multiProfileMode).toBe(false)
		fireEvent.click(toggle)
		expect(useAppStore.getState().multiProfileMode).toBe(true)

		fireEvent.keyDown(document.body, {key: 'Delete'})
		expect(useAppStore.getState().multiProfileMode).toBe(false)
	})

	it('waits while another range of the list loads', async () => {
		useAppStore.setState({playlistScopeReloading: true})
		render(<WizardSummaryContent />)
		expect(screen.getByTestId('blueprint-queue-now')).toBeDisabled()

		await useAppStore.getState().addToQueue()
		expect(api.queue.cmd.add).not.toHaveBeenCalled()
	})

	it('is off for a folder name no folder can have', () => {
		useAppStore.setState({wizardSubfolderEnabled: true, wizardSubfolderName: 'a/b'})
		render(<WizardSummaryContent />)
		expect(screen.getByTestId('blueprint-queue-now')).toBeDisabled()
	})
})

it('queues pasted links in the order the list shows them', async () => {
	useAppStore.setState({wizardMode: 'bulk', playlistSortMode: 'duration-asc'})

	await useAppStore.getState().addToQueue()

	expect(queued().map(item => item.title)).toEqual(['Studio', 'Live two', 'Live one'])
})

describe('with a search active', () => {
	it('Select all adds the rows it shows', async () => {
		useAppStore.setState({selectedPlaylistItemIds: []})
		render(<StepPlaylistItems />)
		await search('live')

		fireEvent.click(screen.getByRole('button', {name: 'Select all'}))

		expect(selected()).toEqual(['e1', 'e3'])
	})

	it('Select none leaves the hidden rows as they are', async () => {
		render(<StepPlaylistItems />)
		await search('live')

		fireEvent.click(screen.getByRole('button', {name: 'Select none'}))

		expect(selected()).toEqual(['e2'])
	})

	it('Delete removes no hidden row', async () => {
		render(<StepPlaylistItems />)
		await search('live')

		fireEvent.keyDown(document.body, {key: 'Delete'})

		expect(useAppStore.getState().removedPlaylistItemIds).toEqual(['e1', 'e3'])
	})
})

it('Delete works beside the closed profile menu of the status strip', () => {
	render(
		<>
			<StepPlaylistItems />
			<StatusStrip />
		</>
	)

	fireEvent.keyDown(document.body, {key: 'Delete'})

	expect(useAppStore.getState().removedPlaylistItemIds).toEqual(['e1', 'e2', 'e3'])
})

describe('Range picker of the playlist list', () => {
	const from = (): HTMLElement => screen.getByRole('textbox', {name: 'From'})
	const to = (): HTMLElement => screen.getByRole('textbox', {name: 'To'})
	const apply = (): HTMLElement => screen.getByTestId('playlist-range-apply')

	it('takes the rows between two places, whichever way round', async () => {
		const user = setupUser()
		render(<StepPlaylistItems />)

		await user.clear(from())
		await user.type(from(), '3')
		await user.clear(to())
		await user.type(to(), '2')
		await user.click(apply())

		expect(selected()).toEqual(['e2', 'e3'])
	})

	it.each([
		['0', '2'],
		['two', '3'],
		['40', '50']
	])('refuses %s to %s, which names no row, instead of clearing the selection', async (first, last) => {
		const user = setupUser()
		render(<StepPlaylistItems />)

		await user.clear(from())
		await user.type(from(), first)
		await user.clear(to())
		await user.type(to(), last)

		expect(apply()).toBeDisabled()
		expect(from()).toHaveAttribute('aria-invalid', 'true')
		expect(selected()).toEqual(['e1', 'e2', 'e3'])
	})
})
