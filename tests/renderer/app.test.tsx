import {render, screen, fireEvent, waitFor, within} from '@testing-library/react'
import {beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {App} from '@renderer/App.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'
import {armQueue} from '../shared/quickDownloadHarness.js'
import {expectHint} from '../shared/hint.js'
import {defaultAppSettings} from '@shared/constants.js'
import {BUILTIN_DOWNLOAD_PROFILES} from '@shared/downloadProfiles.js'

const mockAppApi = buildMockAppApi()

async function openProfileMenu(): Promise<void> {
	const profileMenuTrigger = await screen.findByRole('button', {name: /Switch download profile: Balanced 720p/})
	fireEvent.click(profileMenuTrigger)
	expect(await screen.findByTestId('profiles-profile-menu')).toBeInTheDocument()
}

function expectProfileMenuClosed(): void {
	const profileMenu = screen.queryByTestId('profiles-profile-menu')
	if (profileMenu) {
		expect(profileMenu).toHaveAttribute('data-closed')
	} else {
		expect(profileMenu).not.toBeInTheDocument()
	}
}

describe('App renderer', () => {
	beforeEach(() => {
		useAppStore.setState({
			initialized: false,
			initializing: false,
			splashDismissed: false,
			settings: null,
			language: 'en',
			wizardStep: 'url',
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
			queue: []
		})

		window.appApi = mockAppApi
		window.platform = 'linux'
		window.history.replaceState(null, '', '/')

		vi.clearAllMocks()
	})

	it('renders the app heading and URL input', async () => {
		render(<App />)
		expect(await screen.findByTestId('title-bar')).toHaveTextContent('Creelbox')
		expect(await screen.findByRole('heading', {level: 1, name: 'URL stream deck'})).toBeInTheDocument()
		expect(await screen.findByTestId('profiles-main-input')).toBeInTheDocument()
	})

	it('tells the user when main could not save the queue', async () => {
		render(<App />)
		await screen.findByTestId('profiles-main-input')

		const queueNotSaved = vi.mocked(mockAppApi.queue.events.onSaveFailed)?.mock.calls[0]?.[0]
		queueNotSaved?.()

		expect(await screen.findByText("Creelbox couldn't save your download queue. Recent changes may be missing after a restart.")).toBeInTheDocument()
	})

	it('tells the user when waiting downloads are held back', async () => {
		render(<App />)
		await screen.findByTestId('profiles-main-input')

		const startsHeld = vi.mocked(mockAppApi.queue.events.onStartsHeld)?.mock.calls[0]?.[0]
		startsHeld?.({reason: 'connection'})

		expect(await screen.findByText(/^Downloads can't connect right now\./)).toBeInTheDocument()
	})

	it('shows the action rows by name, with what each does spoken', async () => {
		render(<App />)

		const interactive = await screen.findByTestId('profiles-interactive-download')
		expect(interactive.textContent).toBe('Interactive Download')

		// With no link yet, Interactive is disabled but stays focusable, so its hint still shows.
		expect(interactive).toHaveAttribute('aria-disabled', 'true')
		expect(interactive).not.toHaveAttribute('disabled')
		await expectHint(interactive, 'Step-by-step wizard. Choose format, quality, and more.')

		// Several links are lines in the same field, not a dialog of their own.
		expect(screen.queryByTestId('profiles-bulk-urls')).toBeNull()
		fireEvent.change(screen.getByTestId('profiles-main-input'), {target: {value: 'https://youtu.be/aqz-KE-bpKQ\nhttps://youtu.be/dQw4w9WgXcQ'}})
		expect(await screen.findByTestId('deck-batch-summary')).toHaveTextContent('Ready 2')
	})

	it('submits URL probes through the preload API', async () => {
		render(<App />)

		const input = await screen.findByTestId('profiles-main-input')
		fireEvent.change(input, {target: {value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}})

		fireEvent.click(screen.getByTestId('profiles-interactive-download'))

		await waitFor(() => {
			expect(mockAppApi.downloads.probe).toHaveBeenCalledWith(expect.objectContaining({url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}))
		})
	})

	it('renders quick download and prepares a link in the background, with no modal', async () => {
		// Intake runs in main: its own IntakeService, on a queue projected into the store.
		const api = buildMockAppApi()
		armQueue(api)
		window.appApi = api
		let resolveProbe!: (value: Awaited<ReturnType<typeof api.downloads.probe>>) => void
		vi.mocked(api.downloads.probe).mockReturnValue(
			new Promise(resolve => {
				resolveProbe = resolve
			})
		)
		render(<App />)

		const quick = await screen.findByTestId('profiles-quick-download')
		const fetch = screen.getByTestId('profiles-interactive-download')
		expect(quick.textContent).toMatch(/Quick download/i)
		// Names only on the card: the profile Quick Download uses is in its hint.
		expect(quick).not.toHaveTextContent('Will download using')
		expect(screen.getByTestId('profiles-active-profile-card')).toHaveTextContent('Balanced 720p')
		expect(screen.getByTestId('profiles-active-profile-card')).not.toHaveTextContent('Active profile')
		// Names only on the card; what the profile does is in its hint.
		expect(screen.getByTestId('profiles-active-profile-card')).not.toHaveTextContent('720p ·')
		const trigger = screen.getByTestId('profiles-active-profile-trigger')
		fireEvent.pointerEnter(trigger, {pointerType: 'mouse'})
		fireEvent.mouseEnter(trigger)
		fireEvent.mouseMove(trigger, {clientX: 5, clientY: 5})
		expect(await screen.findByTestId('profile-summary-balanced', undefined, {timeout: 2000})).toHaveTextContent('Up to 720p · Best picture')
		expect(screen.getByTestId('profiles-profile-destination')).toHaveTextContent('Saves to')
		expect(screen.getByTestId('profiles-profile-destination')).toHaveTextContent('/tmp/Balanced 720p')
		expect(screen.getByRole('button', {name: 'Edit active profile'})).toBeInTheDocument()
		// Read-only: the profile editor changes where it saves.
		expect(screen.queryByRole('button', {name: 'Change global destination'})).not.toBeInTheDocument()
		const profileMenuTrigger = screen.getByRole('button', {name: /Switch download profile: Balanced 720p/})
		expect(profileMenuTrigger).toBeInTheDocument()
		// aria-disabled, so its hint still opens; a click does nothing.
		expect(quick).toHaveAttribute('aria-disabled', 'true')

		fireEvent.click(profileMenuTrigger)
		const profileMenu = await screen.findByTestId('profiles-profile-menu')
		expect(profileMenu).toBeInTheDocument()
		expect(profileMenu).toHaveClass('w-[min(50rem,calc(100vw-2rem))]')
		const profileGrid = screen.getByTestId('profiles-profile-menu-grid')
		expect(profileGrid).toHaveClass('grid')
		expect(profileGrid).toHaveClass('grid-cols-[repeat(auto-fit,minmax(13.5rem,1fr))]')
		expect(screen.getByTestId('profiles-profile-option-balanced')).toHaveClass('min-h-12')
		const profileActions = screen.getByTestId('profiles-profile-menu-actions')
		expect(profileActions).toHaveClass('sm:grid-cols-3')
		expect(profileActions).toHaveTextContent('Edit active profile')
		expect(profileActions).toHaveTextContent('New profile')
		expect(profileActions).toHaveTextContent('Manage profiles')

		const input = await screen.findByTestId('profiles-main-input')
		fireEvent.change(input, {target: {value: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}})
		fireEvent.click(quick)

		// The link becomes a probing row in Downloads at once; the field clears
		// for the next link, and nothing blocks the window.
		await waitFor(() => expect(api.intake.add).toHaveBeenCalledTimes(1))
		await waitFor(() => expect(useAppStore.getState().queue).toMatchObject([{status: 'probing', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'}]))
		await waitFor(() => expect(input).toHaveValue(''))
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
		fireEvent.change(input, {target: {value: 'https://www.youtube.com/watch?v=jNQXAC9IVRw'}})
		expect(quick).toHaveAttribute('aria-disabled', 'false')
		expect(fetch).toBeEnabled()

		resolveProbe({
			ok: true,
			data: {
				kind: 'video',
				extractor: 'youtube',
				extractorKey: 'Youtube',
				webpageUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
				isAudioOnlySource: false,
				formats: [{formatId: '22', label: '720p | mp4', ext: 'mp4', resolution: '720p', fps: 30, isVideoOnly: false, isAudioOnly: false}],
				title: 'Test Video',
				thumbnail: '',
				subtitles: {},
				automaticCaptions: {},
				isLive: false,
				hasDrm: false
			}
		})

		await waitFor(() => expect(api.queue.cmd.replaceProbing).toHaveBeenCalledTimes(1))
	})

	it('explains profile destination overrides in the destination hint', async () => {
		const balanced = BUILTIN_DOWNLOAD_PROFILES.find(profile => profile.id === 'balanced')
		expect(balanced).toBeDefined()
		window.appApi = buildMockAppApi({settings: {profiles: {active: {kind: 'builtin', id: 'balanced'}, custom: [], overrides: [{...balanced!, output: {kind: 'fixed', dir: '/mnt/archive'}, subfolder: {enabled: true, name: 'Lectures'}}], enabledOverrides: {}}}})

		render(<App />)

		const destination = await screen.findByTestId('profiles-profile-destination')
		expect(destination).toHaveTextContent('/mnt/archive/Lectures')

		// Which rule produced the path, and the way to change it, are one click
		// away on the screen that starts the download.
		fireEvent.click(destination)
		const menu = await screen.findByTestId('deck-destination-menu')
		expect(menu).toHaveTextContent('Using profile override + profile subfolder')
		expect(within(menu).getByTestId('deck-destination-choose')).toBeInTheDocument()
		expect(within(menu).getByTestId('deck-destination-reset')).toBeInTheDocument()
	})

	it('closes the profile picker when opening the new profile editor', async () => {
		render(<App />)

		expect(screen.queryByTestId('profiles-editor-dialog')).not.toBeInTheDocument()
		await openProfileMenu()

		fireEvent.click(screen.getByRole('button', {name: 'New profile'}))

		await waitFor(() => {
			expectProfileMenuClosed()
		})
		expect(await screen.findByTestId('profiles-editor-dialog')).toBeInTheDocument()
	})

	it('closes the profile picker when opening profile management', async () => {
		render(<App />)

		await openProfileMenu()

		fireEvent.click(screen.getByRole('button', {name: 'Manage profiles'}))

		await waitFor(() => {
			expectProfileMenuClosed()
		})
		expect(await screen.findByTestId('profiles-manage-tab')).toBeInTheDocument()
	})

	it('shows Downloads as a top-level tab', async () => {
		render(<App />)
		fireEvent.click(await screen.findByTestId('home-tab-queue'))
		expect(await screen.findByTestId('queue-manager-tab')).toBeInTheDocument()
	})

	it('shows the welcome-back greeting while warmup is still running', async () => {
		const pendingWarmupApi = buildMockAppApi({settings: {common: {defaultOutputDir: '/tmp', rememberLastOutputDir: false, clipboardAutoDownload: false, clipboardWatchEnabled: false, hotkeyEnabled: false, launchCount: 4}}})
		vi.mocked(pendingWarmupApi.app.warmUp).mockReturnValue(new Promise(() => undefined))
		window.appApi = pendingWarmupApi

		render(<App />)

		expect(await screen.findByTestId('splash-greeting')).toHaveTextContent('Hey, welcome back!')
		expect(screen.getByTestId('splash-overlay')).toHaveTextContent('Preparing downloads')
		expect(useAppStore.getState().initialized).toBe(false)
	})

	it('applies persisted document language and direction during initialization', async () => {
		const settings = defaultAppSettings('/tmp')
		const rtlApi = buildMockAppApi({settings: {...settings, common: {...settings.common, language: 'ar'}}})
		window.appApi = rtlApi
		document.documentElement.lang = 'en'
		document.documentElement.dir = 'ltr'

		await useAppStore.getState().initialize()

		expect(useAppStore.getState().language).toBe('ar')
		expect(document.documentElement.lang).toBe('ar')
		expect(document.documentElement.dir).toBe('rtl')
		expect(rtlApi.app.setLanguage).toHaveBeenCalledWith('ar')
	})
})
