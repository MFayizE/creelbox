// @vitest-environment jsdom
import {fireEvent, render, screen, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {StepUrlInput} from '@renderer/components/wizard/StepUrlInput.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {EMPTY_URL_PEEK} from '@renderer/store/urlPeekSlice.js'
import {defaultAppSettings} from '@shared/constants.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

const VIDEO = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'

function typeUrl(value: string): void {
	fireEvent.change(screen.getByTestId('profiles-main-input'), {target: {value}})
}

describe('URL stream deck', () => {
	beforeEach(() => {
		window.appApi = buildMockAppApi()
		window.platform = 'linux'
		window.history.replaceState(null, '', '#download')
		localStorage.clear()
		useAppStore.setState({queue: [], wizardUrl: '', settings: defaultAppSettings('/tmp'), urlPeek: EMPTY_URL_PEEK})
		vi.clearAllMocks()
	})

	it('reads a single link and says what the profile will take from it', async () => {
		render(<StepUrlInput />)
		typeUrl(VIDEO)

		expect(await screen.findByTestId('deck-peek-title', undefined, {timeout: 3000})).toHaveTextContent('Test Video')
		expect(screen.getByTestId('deck-peek-will-pull')).toHaveTextContent('Will pull')
		// The link's own site, named from the link rather than the probe, so it
		// is there before the answer is.
		expect(screen.getByTestId('deck-peek-site')).toHaveTextContent('youtube.com')
	})

	it('names the file the active profile would land, not a sample', async () => {
		render(<StepUrlInput />)
		typeUrl(VIDEO)

		await waitFor(() => expect(screen.getByTestId('deck-blueprint-file')).toHaveTextContent('Test Video'), {timeout: 3000})
	})

	it('asks nothing of the site for a batch, and nothing once the field is empty', async () => {
		render(<StepUrlInput />)
		typeUrl(`${VIDEO}\nhttps://example.com/two`)

		expect(screen.queryByTestId('deck-peek')).toBeNull()
		await waitFor(() => expect(window.appApi.downloads.probe).not.toHaveBeenCalled())
	})

	it('submits a batch once, however often Pull is pressed', async () => {
		let finish: (placed: boolean) => void = () => undefined
		const bulkQuickDownload = vi.spyOn(useAppStore.getState(), 'bulkQuickDownload').mockImplementation(() => new Promise(resolve => (finish = resolve)))
		render(<StepUrlInput />)
		typeUrl('https://example.com/one\nhttps://example.com/two')
		const pull = screen.getByTestId('profiles-quick-download')

		fireEvent.click(pull)
		fireEvent.click(pull)
		expect(bulkQuickDownload).toHaveBeenCalledOnce()

		finish(true)
		await waitFor(() => expect(pull).toHaveAttribute('aria-disabled', 'false'))
		bulkQuickDownload.mockRestore()
	})

	it('drops a link from the batch by taking it out of the field', () => {
		render(<StepUrlInput />)
		typeUrl('https://example.com/one\nhttps://example.com/two\nhttps://example.com/three')

		expect(screen.getByTestId('profiles-quick-download')).toHaveTextContent('Pull 3 URLs')
		fireEvent.click(screen.getByTestId('deck-batch-remove-https://example.com/two'))

		expect(useAppStore.getState().wizardUrl).toBe('https://example.com/one\nhttps://example.com/three')
		expect(screen.getByTestId('profiles-quick-download')).toHaveTextContent('Pull 2 URLs')
	})

	it('resets batch mode when cleared and disables Smart URL while multiple links remain', () => {
		render(<StepUrlInput />)
		expect(screen.getByTestId('deck-blueprint-sample')).toBeInTheDocument()

		fireEvent.click(screen.getByTestId('deck-mode-batch'))
		expect(screen.getByTestId('deck-mode-batch')).toHaveAttribute('aria-pressed', 'true')

		typeUrl(`${VIDEO}&si=tracked123\nhttps://example.com/two`)
		expect(screen.getByTestId('deck-mode-smart')).toHaveAttribute('aria-disabled', 'true')
		fireEvent.click(screen.getByTestId('url-clear'))

		expect(useAppStore.getState().wizardUrl).toBe('')
		expect(screen.getByTestId('deck-mode-smart')).toHaveAttribute('aria-pressed', 'true')
	})
})
