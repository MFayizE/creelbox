import {act, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {QueueTopActions} from '@renderer/components/queue/QueueTopActions.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {i18next} from '@shared/i18n/index.js'
import en from '@shared/i18n/locales/en.json' with {type: 'json'}
import {setupUser} from '../helpers/userEvent.js'
import {makeItem} from '../shared/fixtures.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

// What the Downloads screen offers from the top bar, beside its name and count.
describe('QueueTopActions', () => {
	// The store is one object for the whole run, so an action stubbed here is
	// stubbed for every suite after it: put the real one back.
	let realRetry: (itemId: string) => Promise<void>
	let realQuickDownload: ReturnType<typeof useAppStore.getState>['quickDownload']

	beforeEach(async () => {
		await i18next.init({lng: 'en', resources: {en: {translation: en}}})
		realRetry = useAppStore.getState().retryQueueItem
		realQuickDownload = useAppStore.getState().quickDownload
		useAppStore.setState({queue: [], schedulerPaused: false, queueInspectorOpen: true})
	})

	afterEach(() => {
		useAppStore.setState({queue: [], schedulerPaused: false, queueInspectorOpen: true, retryQueueItem: realRetry, quickDownload: realQuickDownload})
	})

	it('counts the queue-wide actions it shows when nothing has failed', () => {
		useAppStore.setState({queue: [makeItem({id: 'a', title: 'A video', status: 'running'})]})

		render(<QueueTopActions />)

		expect(screen.getByTestId('queue-pause-all')).toBeInTheDocument()
		expect(screen.getByTestId('queue-resume-all')).toBeInTheDocument()
		expect(screen.getByTestId('queue-add-url')).toBeInTheDocument()
		// Retry answers a problem; with nothing failed there is no problem to answer.
		expect(screen.queryByTestId('queue-retry-failed')).toBeNull()
	})

	it('offers to retry only what failed, and says how much that is', () => {
		useAppStore.setState({queue: [makeItem({id: 'a', title: 'A video', status: 'error'}), makeItem({id: 'b', title: 'B video', status: 'error'}), makeItem({id: 'c', title: 'C video', status: 'done'})]})
		const retryQueueItem = vi.fn(async (_itemId: string) => {})
		useAppStore.setState({retryQueueItem})

		render(<QueueTopActions />)
		const retry = screen.getByTestId('queue-retry-failed')
		expect(retry).toHaveTextContent('Retry Failed (2)')

		fireEvent.click(retry)
		expect(retryQueueItem.mock.calls.map(call => call[0])).toEqual(['a', 'b'])
	})

	// A link that failed while it was checked has no download to repeat: the queue
	// refuses the download retry for it, so the button must check the link again.
	it('checks a link again when its check failed, and downloads again when its download failed', () => {
		window.appApi = buildMockAppApi()
		useAppStore.setState({queue: [makeItem({id: 'unchecked', status: 'error', job: {kind: 'unresolved', extractor: '', extractorKey: ''}, probeMode: 'video'}), makeItem({id: 'broken', status: 'error'})]})

		render(<QueueTopActions />)
		fireEvent.click(screen.getByRole('button', {name: 'Retry Failed (2)'}))

		expect(vi.mocked(window.appApi.intake.retry).mock.calls.map(([request]) => request.itemId)).toEqual(['unchecked'])
		expect(window.appApi.queue.cmd.retry).toHaveBeenCalledExactlyOnceWith({itemId: 'broken'})
	})

	it('names the details panel button, which shows only an icon', () => {
		render(<QueueTopActions />)

		expect(screen.getByRole('button', {name: /details panel/i})).toBe(screen.getByTestId('queue-inspector-toggle'))
	})

	// Below a wide window these two show only an icon, so the hint names them.
	it.each([
		['queue-retry-failed', 'Retry Failed (1)'],
		['queue-add-url', 'Add URL']
	])('%s says what it does on focus, and is announced once', async (testId, text) => {
		useAppStore.setState({queue: [makeItem({id: 'a', status: 'error'})]})
		render(<QueueTopActions />)
		const button = screen.getByTestId(testId)

		act(() => button.focus())

		await waitFor(() => expect(document.querySelector('[data-slot="tooltip-content"]')).toHaveTextContent(text))
		expect(button).toHaveAccessibleName(text)
		expect(button).not.toHaveAccessibleDescription()
	})

	it('does not offer to pause a queue that is already paused', () => {
		useAppStore.setState({queue: [makeItem({id: 'a', title: 'A video', status: 'pending'})], schedulerPaused: true})

		render(<QueueTopActions />)

		expect(screen.getByTestId('queue-pause-all')).toHaveAttribute('aria-disabled', 'true')
		expect(screen.getByTestId('queue-resume-all')).not.toHaveAttribute('aria-disabled', 'true')
	})

	it('offers to resume only when something is paused', () => {
		useAppStore.setState({queue: [makeItem({id: 'a', title: 'A video', status: 'running'})], schedulerPaused: false})
		render(<QueueTopActions />)
		expect(screen.getByTestId('queue-resume-all')).toHaveAttribute('aria-disabled', 'true')

		act(() => useAppStore.setState({queue: [makeItem({id: 'a', title: 'A video', status: 'paused-active'})]}))
		expect(screen.getByTestId('queue-resume-all')).not.toHaveAttribute('aria-disabled', 'true')
	})

	it('turns the inspector off and on, and says which it is', () => {
		render(<QueueTopActions />)
		const toggle = screen.getByTestId('queue-inspector-toggle')
		expect(toggle).toHaveAttribute('aria-pressed', 'true')

		fireEvent.click(toggle)
		expect(useAppStore.getState().queueInspectorOpen).toBe(false)
		expect(screen.getByTestId('queue-inspector-toggle')).toHaveAttribute('aria-pressed', 'false')
	})

	// One link into the queue without leaving it. The URL screen is still where a
	// download is set up in full.
	it('queues a link from the quick add, and refuses what is not a link', async () => {
		const quickDownload = vi.fn(async (_request: {url: string; entry: string}) => 'placed' as const)
		useAppStore.setState({quickDownload: quickDownload})

		render(<QueueTopActions />)
		fireEvent.click(screen.getByTestId('queue-add-url'))

		const field = screen.getByTestId('queue-quick-add-url')
		fireEvent.change(field, {target: {value: 'not a link'}})
		expect(screen.getByTestId('queue-quick-add-confirm')).toHaveAttribute('aria-disabled', 'true')

		fireEvent.change(field, {target: {value: 'https://www.youtube.com/watch?v=abc'}})
		fireEvent.click(screen.getByTestId('queue-quick-add-confirm'))

		expect(quickDownload).toHaveBeenCalledWith({url: 'https://www.youtube.com/watch?v=abc', entry: 'downloads'})
		await waitFor(() => expect(screen.queryByTestId('queue-quick-add')).toBeNull())
	})

	it('closes the quick add without queuing anything', () => {
		const quickDownload = vi.fn(async (_request: {url: string; entry: string}) => 'placed' as const)
		useAppStore.setState({quickDownload: quickDownload})

		render(<QueueTopActions />)
		fireEvent.click(screen.getByTestId('queue-add-url'))
		fireEvent.change(screen.getByTestId('queue-quick-add-url'), {target: {value: 'https://example.com/video'}})
		fireEvent.click(screen.getByTestId('queue-quick-add-cancel'))

		expect(quickDownload).not.toHaveBeenCalled()
		expect(screen.queryByTestId('queue-quick-add')).toBeNull()
	})

	it('edits the profile over the dialog, which keeps the address already typed', async () => {
		const user = setupUser()
		window.appApi = buildMockAppApi()
		render(<QueueTopActions />)
		await user.click(screen.getByTestId('queue-add-url'))
		await user.type(screen.getByTestId('queue-quick-add-url'), 'https://example.com/video')

		await user.click(screen.getByTestId('queue-quick-add-profile'))
		await user.click(await screen.findByRole('button', {name: 'Edit active profile'}))

		expect(await screen.findByTestId('profiles-editor-dialog')).toBeInTheDocument()
		expect(screen.getByTestId('queue-quick-add-url')).toHaveValue('https://example.com/video')
	})
})
