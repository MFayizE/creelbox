// @vitest-environment jsdom
import {afterEach, beforeEach, describe, expect, it, vi, type MockInstance} from 'vite-plus/test'
import {render, act, fireEvent, screen} from '@testing-library/react'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {StepUrlInput} from '@renderer/components/wizard/StepUrlInput.js'
import {notify} from '@renderer/lib/notify.js'
import {bindCopiedLinks} from '@renderer/store/wizard/copiedLinkIntake.js'
import {selectProfilesTab} from '@renderer/components/wizard/homeTabRoute.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'
import {defaultAppSettings} from '@shared/constants.js'
import type {AppApi} from '@shared/api.js'

let mockApi: AppApi
let unbindCopiedLinks: () => void
let clipboardListener: ((url: string) => void) | null

function resetStore(overrides: Partial<ReturnType<typeof useAppStore.getState>> = {}): void {
	const settings = defaultAppSettings('/tmp')
	useAppStore.setState({
		initialized: true,
		initializing: false,
		splashDismissed: true,
		settings: {...settings, common: {...settings.common, rememberLastOutputDir: false, clipboardWatchEnabled: true, cookiesMode: 'off', cookiesPath: ''}},
		wizardStep: 'url',
		wizardMode: 'single',
		formatsLoading: false,
		wizardUrl: '',
		wizardTitle: '',
		wizardThumbnail: '',
		wizardFormats: [],
		selectedVideoFormatId: '',
		audioSelection: {kind: 'none'},
		wizardMediaKind: 'video',
		wizardOutputDir: '',
		wizardError: null,
		wizardErrorOrigin: null,
		playlistItems: [],
		queue: [],
		copiedLink: null,
		...overrides
	})
}

beforeEach(() => {
	window.history.replaceState(null, '', '/')
	clipboardListener = null
	mockApi = buildMockAppApi()
	mockApi.events.onClipboardUrl = (cb): (() => void) => {
		clipboardListener = cb
		return () => {
			clipboardListener = null
		}
	}
	window.appApi = mockApi
	window.platform = 'linux'
	resetStore()
	unbindCopiedLinks = bindCopiedLinks(useAppStore.setState, useAppStore.getState)
})

afterEach(() => {
	unbindCopiedLinks()
})

const FRESH_URL = 'https://www.youtube.com/watch?v=fromClipboard'
const OLD_URL = 'https://www.youtube.com/watch?v=alreadyHere'

function copy(text: string): void {
	act(() => {
		clipboardListener!(text)
	})
}

describe('wizard clipboard auto-fill', () => {
	let toastSpy: MockInstance<typeof notify.clipboard>

	beforeEach(() => {
		toastSpy = vi.spyOn(notify, 'clipboard').mockImplementation(() => undefined)
	})

	afterEach(() => {
		toastSpy.mockRestore()
	})

	it('fills an empty URL field', () => {
		render(<StepUrlInput />)

		copy(FRESH_URL)

		expect(useAppStore.getState().wizardUrl).toBe(FRESH_URL)
		expect(toastSpy).toHaveBeenCalledExactlyOnceWith('Link added from clipboard')
	})

	it('offers a link copied over a field that already holds one, and leaves the field alone', () => {
		useAppStore.setState({wizardUrl: OLD_URL})
		render(<StepUrlInput />)

		copy(FRESH_URL)

		expect(useAppStore.getState().wizardUrl).toBe(OLD_URL)
		expect(screen.getByTestId('deck-clipboard-url')).toHaveTextContent(FRESH_URL)
		expect(toastSpy).not.toHaveBeenCalled()
	})

	it('takes the offered link into the field when it is used', () => {
		useAppStore.setState({wizardUrl: OLD_URL})
		render(<StepUrlInput />)
		copy(FRESH_URL)

		fireEvent.click(screen.getByTestId('deck-clipboard-use'))

		expect(useAppStore.getState().wizardUrl).toBe(FRESH_URL)
		expect(screen.queryByTestId('deck-clipboard-radar')).not.toBeInTheDocument()
	})

	it('drops the offer when it is dismissed, keeping what was typed', () => {
		useAppStore.setState({wizardUrl: OLD_URL})
		render(<StepUrlInput />)
		copy(FRESH_URL)

		fireEvent.click(screen.getByTestId('deck-clipboard-dismiss'))

		expect(screen.queryByTestId('deck-clipboard-radar')).not.toBeInTheDocument()
		expect(useAppStore.getState().wizardUrl).toBe(OLD_URL)
	})

	it('offers the newest link each time one is copied over a filled field', () => {
		render(<StepUrlInput />)

		copy(OLD_URL)
		copy(FRESH_URL)

		expect(useAppStore.getState().wizardUrl).toBe(OLD_URL)
		expect(screen.getByTestId('deck-clipboard-url')).toHaveTextContent(FRESH_URL)
	})

	it('ignores a link inside other text', () => {
		useAppStore.setState({wizardUrl: OLD_URL})
		render(<StepUrlInput />)

		copy(`watch this: ${FRESH_URL}`)

		expect(useAppStore.getState().wizardUrl).toBe(OLD_URL)
		expect(toastSpy).not.toHaveBeenCalled()
	})

	it('waits while a probe is in flight, then offers the latest copied link', () => {
		useAppStore.setState({wizardUrl: OLD_URL, formatsLoading: true})
		render(<StepUrlInput />)

		copy('https://www.youtube.com/watch?v=older')
		copy(FRESH_URL)
		expect(screen.queryByTestId('deck-clipboard-radar')).not.toBeInTheDocument()

		act(() => useAppStore.setState({formatsLoading: false}))
		expect(screen.getByTestId('deck-clipboard-url')).toHaveTextContent(FRESH_URL)
	})

	it('waits while another home tab is shown', () => {
		render(<StepUrlInput />)
		act(() => selectProfilesTab('queue'))

		copy(FRESH_URL)
		expect(useAppStore.getState().wizardUrl).toBe('')

		act(() => selectProfilesTab('download'))
		expect(useAppStore.getState().wizardUrl).toBe(FRESH_URL)
	})

	it('keeps a link copied while the URL step is not shown, and applies it when it is', () => {
		copy(FRESH_URL)
		expect(useAppStore.getState().wizardUrl).toBe('')

		render(<StepUrlInput />)
		expect(useAppStore.getState().wizardUrl).toBe(FRESH_URL)
	})

	it('auto-fills even while the splash screen is dismissing', () => {
		resetStore({initialized: true, splashDismissed: false})
		render(<StepUrlInput />)

		copy(FRESH_URL)

		expect(useAppStore.getState().wizardUrl).toBe(FRESH_URL)
	})

	it('hints at Bulk URLs for several links, never filling or opening anything', () => {
		useAppStore.setState({wizardUrl: OLD_URL})
		render(<StepUrlInput />)

		copy('Grab https://example.com/one, https://example.com/two')

		expect(useAppStore.getState().wizardUrl).toBe(OLD_URL)
		expect(screen.queryByTestId('deck-batch')).not.toBeInTheDocument()
		expect(toastSpy).toHaveBeenCalledExactlyOnceWith('Multiple links copied — use Bulk URLs to add them')
	})

	it('drops a waiting link when several links are copied after it', () => {
		useAppStore.setState({formatsLoading: true})
		render(<StepUrlInput />)

		copy(FRESH_URL)
		copy('Grab https://example.com/one, https://example.com/two')
		act(() => useAppStore.setState({formatsLoading: false}))

		expect(useAppStore.getState().wizardUrl).toBe('')
	})

	it('clearing the field leaves it empty', () => {
		useAppStore.setState({wizardUrl: OLD_URL})
		render(<StepUrlInput />)

		fireEvent.click(screen.getByTestId('url-clear'))

		expect(useAppStore.getState().wizardUrl).toBe('')
	})
})

describe('URL input clear icon', () => {
	it('is hidden when the field is empty', () => {
		render(<StepUrlInput />)
		expect(screen.queryByTestId('url-clear')).not.toBeInTheDocument()
	})

	it('appears when the field has a value and clears it on click', () => {
		useAppStore.setState({wizardUrl: 'https://www.youtube.com/watch?v=abc'})
		render(<StepUrlInput />)

		const clearBtn = screen.getByTestId('url-clear')
		fireEvent.click(clearBtn)

		expect(useAppStore.getState().wizardUrl).toBe('')
	})

	it('treats whitespace-only values as empty (no clear icon)', () => {
		useAppStore.setState({wizardUrl: '   '})
		render(<StepUrlInput />)
		expect(screen.queryByTestId('url-clear')).not.toBeInTheDocument()
	})
})

describe('several links in the deck', () => {
	it('reads links separated by commas as a batch, not one link', () => {
		render(<StepUrlInput />)

		fireEvent.change(screen.getByTestId('profiles-main-input'), {target: {value: 'https://example.com/one, https://example.com/two'}})

		expect(screen.getByTestId('deck-batch-summary')).toHaveTextContent('Ready 2')
		expect(screen.getByTestId('deck-mode-batch')).toHaveAttribute('aria-pressed', 'true')
	})

	it('counts what it will pull and says what it dropped', () => {
		render(<StepUrlInput />)

		fireEvent.change(screen.getByTestId('profiles-main-input'), {target: {value: 'https://example.com/one\nhttps://example.com/two\nhttps://example.com/two'}})

		const summary = screen.getByTestId('deck-batch-summary')
		expect(summary).toHaveTextContent('Ready 2')
		expect(summary).toHaveTextContent('1 duplicate cleaned')
	})

	it('keeps both actions out of reach until a link is accepted', () => {
		render(<StepUrlInput />)

		const quick = screen.getByTestId('profiles-quick-download')
		expect(quick).toHaveAttribute('aria-disabled', 'true')

		fireEvent.change(screen.getByTestId('profiles-main-input'), {target: {value: 'not a link at all'}})
		expect(quick).toHaveAttribute('aria-disabled', 'true')

		fireEvent.change(screen.getByTestId('profiles-main-input'), {target: {value: 'https://example.com/one'}})
		expect(quick).toHaveAttribute('aria-disabled', 'false')
	})

	it('hands a batch to the picker as selectable rows', () => {
		render(<StepUrlInput />)
		fireEvent.change(screen.getByTestId('profiles-main-input'), {target: {value: 'https://example.com/one\nhttps://example.com/two'}})

		fireEvent.click(screen.getByTestId('profiles-interactive-download'))

		const state = useAppStore.getState()
		expect(state.wizardStep).toBe('playlistItems')
		expect(state.wizardMode).toBe('bulk')
		expect(state.playlistItems.map(item => item.url)).toEqual(['https://example.com/one', 'https://example.com/two'])
	})
})
