import {act, render, screen, fireEvent} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {QueueInspector} from '@renderer/components/queue/QueueInspector.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {makeItem} from '../shared/fixtures.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

// The inspector reports the selected row from the queue snapshot the renderer
// already holds. A fact the snapshot does not carry says so rather than
// showing a plausible blank.
describe('Queue inspector', () => {
	beforeEach(() => {
		useAppStore.setState({queue: []})
	})

	// A failed row is read for one reason: to find out why, and to try again.
	it('leads a failed row with what went wrong and a way to retry', () => {
		const retryQueueItem = vi.fn(async (_itemId: string) => {})
		useAppStore.setState({retryQueueItem})
		const item = makeItem({id: 'bad', title: 'Broken', status: 'error', error: {kind: 'network', raw: 'connection reset'}})

		render(<QueueInspector item={item} />)

		const card = screen.getByTestId('queue-inspector-error')
		expect(card).toHaveTextContent("Couldn't complete transfer")
		fireEvent.click(screen.getByTestId('queue-inspector-error-retry'))
		expect(retryQueueItem).toHaveBeenCalledWith('bad')
	})

	it.each(['queue-inspector-retry', 'queue-inspector-error-retry'])('checks the link again from %s when the check itself failed', testId => {
		const retryQueueItem = vi.fn(async (_itemId: string) => {})
		useAppStore.setState({retryQueueItem})
		window.appApi = buildMockAppApi()
		const item = makeItem({id: 'unchecked', status: 'error', job: {kind: 'unresolved', extractor: '', extractorKey: ''}, probeMode: 'video'})
		useAppStore.setState({queue: [item]})

		render(<QueueInspector item={item} />)
		fireEvent.click(screen.getByTestId(testId))

		expect(window.appApi.intake.retry).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({itemId: 'unchecked'}))
		expect(retryQueueItem).not.toHaveBeenCalled()
	})

	it('leads the footer with retry on a failed row, and the folder otherwise', () => {
		const {unmount} = render(<QueueInspector item={makeItem({id: 'bad', title: 'Broken', status: 'error'})} />)
		expect(screen.getByTestId('queue-inspector-retry')).toBeInTheDocument()
		expect(screen.queryByTestId('queue-inspector-open')).toBeNull()
		unmount()

		render(<QueueInspector item={makeItem({id: 'good', title: 'Fine', status: 'done'})} />)
		expect(screen.getByTestId('queue-inspector-open')).toBeInTheDocument()
		expect(screen.queryByTestId('queue-inspector-retry')).toBeNull()
		expect(screen.queryByTestId('queue-inspector-error')).toBeNull()
	})

	// The log covers the run you are in; it is not kept across restarts.
	it('shows what the download said, and offers to copy it', async () => {
		const getLog = vi.fn().mockResolvedValue({ok: true, data: ['[creelbox] Resolving https://example.com/v', '[ERROR]    the site refused the download']})
		const api = buildMockAppApi()
		api.queue.cmd.getLog = getLog
		window.appApi = api

		render(<QueueInspector item={makeItem({id: 'bad', title: 'Broken', status: 'error'})} />)
		fireEvent.click(screen.getByTestId('queue-inspector-tab-logs'))

		expect(await screen.findByTestId('queue-inspector-logs')).toHaveTextContent('the site refused the download')
		expect(getLog).toHaveBeenCalledWith({itemId: 'bad'})
		expect(screen.getByTestId('queue-inspector-copy-logs')).toBeInTheDocument()
		expect(screen.queryByTestId('queue-inspector-files')).toBeNull()
		expect(screen.queryByTestId('queue-inspector-no-files')).toBeNull()
	})

	it('says so when a row has written nothing this session', async () => {
		const getLog = vi.fn().mockResolvedValue({ok: true, data: []})
		const api = buildMockAppApi()
		api.queue.cmd.getLog = getLog
		window.appApi = api

		render(<QueueInspector item={makeItem({id: 'old', title: 'From before', status: 'done'})} />)
		fireEvent.click(screen.getByTestId('queue-inspector-tab-logs'))

		expect(await screen.findByTestId('queue-inspector-no-logs')).toBeInTheDocument()
	})

	it('reads the log again while the download runs, and once more when it ends', async () => {
		vi.useFakeTimers()
		try {
			const lines = ['[download] 1%']
			const api = buildMockAppApi()
			api.queue.cmd.getLog = vi.fn(async () => ({ok: true as const, data: [...lines]}))
			window.appApi = api
			const {rerender} = render(<QueueInspector item={makeItem({id: 'going', status: 'running'})} />)
			fireEvent.click(screen.getByTestId('queue-inspector-tab-logs'))
			await act(() => vi.advanceTimersByTimeAsync(0))
			expect(screen.getByTestId('queue-inspector-logs')).toHaveTextContent('1%')

			lines.push('[download] 50%')
			await act(() => vi.advanceTimersByTimeAsync(2_000))
			expect(screen.getByTestId('queue-inspector-logs')).toHaveTextContent('50%')

			lines.push('[Merger] done')
			rerender(<QueueInspector item={makeItem({id: 'going', status: 'done'})} />)
			await act(() => vi.advanceTimersByTimeAsync(0))
			expect(screen.getByTestId('queue-inspector-logs')).toHaveTextContent('[Merger] done')
			vi.mocked(api.queue.cmd.getLog).mockClear()
			await act(() => vi.advanceTimersByTimeAsync(10_000))
			expect(api.queue.cmd.getLog).not.toHaveBeenCalled()
		} finally {
			vi.useRealTimers()
		}
	})

	it('sends a failed row from its error card to the logs', async () => {
		const getLog = vi.fn().mockResolvedValue({ok: true, data: ['[ERROR] nope']})
		const api = buildMockAppApi()
		api.queue.cmd.getLog = getLog
		window.appApi = api

		render(<QueueInspector item={makeItem({id: 'bad', title: 'Broken', status: 'error'})} />)
		fireEvent.click(screen.getByTestId('queue-inspector-inspect-logs'))

		expect(await screen.findByTestId('queue-inspector-logs')).toHaveTextContent('nope')
	})

	it('asks for a selection when there is none', () => {
		render(<QueueInspector item={null} />)

		expect(screen.getByTestId('queue-inspector-empty')).toBeInTheDocument()
		expect(screen.getAllByText('Nothing selected')).toHaveLength(1)
	})

	it('names the row, its source and its state', () => {
		render(<QueueInspector item={makeItem({id: 'a', title: 'Sintel', url: 'https://www.youtube.com/watch?v=x', status: 'running', progressPercent: 34})} />)

		expect(screen.getByRole('heading', {name: 'Sintel'})).toBeInTheDocument()
		expect(screen.getByTestId('queue-inspector-source')).toHaveTextContent('youtube.com')
		expect(screen.getByTestId('queue-inspector-state')).toHaveAttribute('data-state-tone', 'running')
	})

	it('lists the files a finished row made', () => {
		const item = makeItem({id: 'b', title: 'Spring', status: 'done'})
		render(<QueueInspector item={{...item, artifacts: [{id: 'f1', kind: 'media', path: '/out/Spring.mp4', fileName: 'Spring.mp4', sizeBytes: 1024 * 1024, discoveredAt: '2026-01-01T00:00:00.000Z'}]}} />)

		fireEvent.click(screen.getByTestId('queue-inspector-tab-files'))

		expect(screen.getByTestId('queue-inspector-files')).toHaveTextContent('Spring.mp4')
	})

	it('shows an already-downloaded notice with Save under another name', () => {
		const add = vi.fn().mockResolvedValue({ok: true, data: {ids: ['dup'], skippedAlreadyQueued: 0}})
		const api = buildMockAppApi()
		api.queue.cmd.add = add
		window.appApi = api
		const item = makeItem({
			id: 'done-dup',
			title: 'Existing',
			status: 'done',
			lastStatus: {key: 'complete', params: {alreadyDownloaded: 1}},
			job: {
				kind: 'ranged-format',
				extractor: 'youtube',
				extractorKey: 'Youtube',
				intent: {kind: 'video-audio', goal: 'best-picture', tier: '1080', fileType: 'auto', audio: {native: {kind: 'default'}}},
				filenameTemplate: 'Existing [abc]',
				sponsorBlock: {mode: 'off'},
				embed: {chapters: false, metadata: false, thumbnail: false, description: false, thumbnailSidecar: false}
			}
		})

		render(<QueueInspector item={item} />)

		expect(screen.getByTestId('queue-inspector-already-downloaded')).toHaveTextContent('Already downloaded')
		fireEvent.click(screen.getByTestId('queue-save-under-another-name'))
		expect(add).toHaveBeenCalledTimes(1)
		const added = add.mock.calls[0]?.[0]?.[0]
		expect(added?.job?.filenameTemplate).toBe('Existing [abc] (2)')
	})

	it('says a row has no files rather than showing an empty list', () => {
		render(<QueueInspector item={makeItem({id: 'c', title: 'Waiting one', status: 'pending'})} />)

		fireEvent.click(screen.getByTestId('queue-inspector-tab-files'))

		expect(screen.getByTestId('queue-inspector-no-files')).toBeInTheDocument()
	})

	it('shows the total artifact size, live transfer speed, and close button in Details', () => {
		const onClose = vi.fn()
		const item = makeItem({id: 'run', title: 'Running', status: 'running', progressPercent: 48, artifacts: [{id: 'f1', kind: 'media', path: '/out/Run.mp4', fileName: 'Run.mp4', sizeBytes: 1024 * 1024, discoveredAt: '2026-01-01T00:00:00.000Z'}]})
		useAppStore.setState({queueTransfers: {run: {speedBps: 5 * 1024 * 1024}}})

		render(<QueueInspector item={item} onClose={onClose} />)

		const details = screen.getByTestId('queue-inspector-details')
		expect(details).toHaveTextContent('48% • 5.0 MiB/s')
		expect(details).toHaveTextContent('1 MiB')
		fireEvent.click(screen.getByTestId('queue-inspector-close'))
		expect(onClose).toHaveBeenCalledOnce()
	})
})
