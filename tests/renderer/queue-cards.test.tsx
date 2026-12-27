import {act, fireEvent, render, screen, waitFor, within} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {QueueManagerTab} from '@renderer/components/queue/QueueManagerTab.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {RESET_WIZARD_STATE} from '@renderer/store/wizard/commands.js'
import {defaultAppSettings} from '@shared/constants.js'
import {STATUS_KEY} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {makeItem} from '../shared/fixtures.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

// The cards view is the table read another way: every question, offer and
// notice of a row must reach a user who never opens the table.

const scrollToIndex = vi.hoisted(() => vi.fn())
vi.mock('@tanstack/react-virtual', () => ({
	useVirtualizer: ({count, estimateSize}: {count: number; estimateSize: () => number}) => ({
		getTotalSize: () => count * estimateSize(),
		getVirtualItems: () => Array.from({length: count}, (_, index) => ({index, key: index, size: estimateSize(), start: index * estimateSize()})),
		measureElement: () => undefined,
		scrollToIndex
	})
}))

const UNRESOLVED: QueueItem['job'] = {kind: 'unresolved', extractor: '', extractorKey: ''}
const LINK = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
const actions = {retryQuickDownloadRow: vi.fn(), chooseQuickDownloadRow: vi.fn(), cancelItemDownload: vi.fn(), takeListOffer: vi.fn(), dismissListOffer: vi.fn()}

function seed(...queue: QueueItem[]): void {
	useAppStore.setState({...RESET_WIZARD_STATE, settings: defaultAppSettings('/tmp'), queue, queueView: 'cards', queueFocus: null, queueTransfers: {}, siteCooldowns: [], heldProbes: [], schedulerPaused: false, ...actions})
	render(<QueueManagerTab />)
}

const card = (id: string): HTMLElement => screen.getByTestId(`queue-card-${id}`)

beforeEach(() => {
	scrollToIndex.mockReset()
	for (const fn of Object.values(actions)) fn.mockReset()
	window.appApi = buildMockAppApi()
	window.localStorage.clear()
})

describe('a download on a card', () => {
	it('asks its open question', () => {
		seed(makeItem({id: 'list', status: 'needs-choice', url: LINK, job: UNRESOLVED, probeMode: 'playlist', choice: {kind: 'list-size', loaded: 40, capped: false}}))
		fireEvent.click(within(card('list')).getByTestId('queue-choice-all'))
		expect(actions.chooseQuickDownloadRow).toHaveBeenCalledWith('list', 'all')
	})

	it('explains a link that could not be read, and retries it', () => {
		seed(makeItem({id: 'failed', status: 'error', url: LINK, job: UNRESOLVED, probeMode: 'video', error: {kind: 'network', raw: 'offline'}}))
		const notes = within(card('failed')).getByTestId('queue-attention-failed')
		expect(notes).toHaveTextContent('Network error')
		fireEvent.click(within(notes).getByRole('button', {name: 'Retry'}))
		expect(actions.retryQuickDownloadRow).toHaveBeenCalledWith('failed')
	})

	it('offers the list its link also names', () => {
		seed(makeItem({id: 'video', status: 'pending', url: LINK, listOffer: `${LINK}&list=PLtest`}))
		fireEvent.click(within(card('video')).getByTestId('queue-list-offer-video'))
		expect(actions.takeListOffer).toHaveBeenCalledWith('video')
	})

	it('can be cancelled while its link is looked up', () => {
		seed(makeItem({id: 'probing', status: 'probing', url: LINK, title: LINK, job: UNRESOLVED, probeMode: 'video'}))
		fireEvent.click(within(card('probing')).getByRole('button', {name: 'Cancel'}))
		expect(actions.cancelItemDownload).toHaveBeenCalledWith('probing')
	})

	it('says which limit it waits for, and what is missing from the result', () => {
		useAppStore.setState({siteCooldowns: []})
		seed(makeItem({id: 'waiting', status: 'pending', url: LINK}), makeItem({id: 'limited', status: 'done', url: LINK, lastStatus: {key: STATUS_KEY.qualityLimited, params: {height: 360}}}))
		act(() => useAppStore.setState({siteCooldowns: [{site: 'youtube', until: new Date(Date.now() + 600_000).toISOString(), evidence: 'rateLimited'}]}))
		expect(within(card('waiting')).getByTestId('queue-site-waiting')).toBeInTheDocument()
		expect(within(card('limited')).getByTestId('queue-quality-warning')).toHaveTextContent('Limited to 360p')
	})

	it('shows a progress bar only where there is progress to show', () => {
		seed(makeItem({id: 'failed', status: 'error', progressPercent: 0}), makeItem({id: 'starting', status: 'running', progressPercent: 0}), makeItem({id: 'paused', status: 'paused-held', progressPercent: 30}))
		expect(within(card('failed')).queryByRole('progressbar')).toBeNull()
		expect(within(card('starting')).getByRole('progressbar')).toBeInTheDocument()
		expect(within(card('paused')).getByRole('progressbar')).toBeInTheDocument()
	})

	it('is scrolled to and highlighted by a View command', async () => {
		seed(...Array.from({length: 30}, (_, index) => makeItem({id: `item-${index}`, title: `Video ${index}`, status: 'pending', addedAt: new Date(Date.UTC(2026, 5, 1, 0, index)).toISOString()})))
		act(() => useAppStore.getState().showQueueItem('item-9'))

		await waitFor(() => expect(card('item-9')).toHaveAttribute('data-highlighted', 'true'))
		expect(card('item-8')).not.toHaveAttribute('data-highlighted')
		// Newest first, so the tenth of 30 is the 21st card. Scrolled by the cards' own list, last.
		expect(scrollToIndex).toHaveBeenLastCalledWith(20, {align: 'center'})
	})
})
