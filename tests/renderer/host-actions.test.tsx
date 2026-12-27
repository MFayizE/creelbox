import {render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {QueueQuickAddDialog} from '@renderer/components/queue/QueueQuickAddDialog.js'
import {TooltipProvider} from '@renderer/components/ui/tooltip.js'
import {copyText, openFolder, openLink, pickBrowserProfileFolder, pickCookiesFile, pickExecutable, pickFolder} from '@renderer/lib/hostActions.js'
import {setNotificationSink} from '@renderer/lib/notify.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {defaultAppSettings} from '@shared/constants.js'
import {fail, ok} from '@shared/result.js'
import {setupUser} from '../helpers/userEvent.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

const refused = fail({code: 'unknown' as const, message: 'portal unavailable', recoverable: true})
const sink = vi.fn()
const INITIAL_STORE = useAppStore.getState()

beforeEach(() => {
	sink.mockReset()
	setNotificationSink(sink)
	window.appApi = buildMockAppApi()
	useAppStore.setState({...INITIAL_STORE, settings: defaultAppSettings('/tmp')}, true)
})

afterEach(() => {
	setNotificationSink(null)
	vi.unstubAllGlobals()
})

describe('a system action that is refused says so', () => {
	const cases = [
		{name: 'folder chooser', run: () => pickFolder(), api: () => window.appApi.dialog.chooseFolder, message: 'Could not open the folder picker.'},
		{name: 'browser profile chooser', run: () => pickBrowserProfileFolder(), api: () => window.appApi.dialog.chooseBrowserProfileFolder, message: 'Could not open the folder picker.'},
		{name: 'cookies file chooser', run: () => pickCookiesFile(), api: () => window.appApi.dialog.chooseFile, message: 'Could not open the file picker.'},
		{name: 'program chooser', run: () => pickExecutable('yt-dlp'), api: () => window.appApi.dialog.chooseExecutable, message: 'Could not open the file picker.'},
		{name: 'open folder', run: () => openFolder('/gone'), api: () => window.appApi.shell.openFolder, message: 'Could not open that folder. A new folder is created when its first download starts.'},
		{name: 'open link', run: () => openLink('https://example.com'), api: () => window.appApi.shell.openExternal, message: 'Could not open that.'}
	]

	it.each(cases)('$name: an answer with an error, and no answer at all', async ({run, api, message}) => {
		vi.mocked(api() as () => Promise<unknown>).mockResolvedValueOnce(refused)
		await run()
		vi.mocked(api() as () => Promise<unknown>).mockRejectedValueOnce(new Error('ipc gone'))
		await run()
		expect(sink.mock.calls.map(call => call.slice(0, 2))).toEqual([
			['error', message],
			['error', message]
		])
	})

	it('stays quiet when the user cancels a chooser', async () => {
		vi.mocked(window.appApi.dialog.chooseFolder).mockResolvedValue(ok({path: null}))
		await expect(pickFolder('/from')).resolves.toBeNull()
		expect(window.appApi.dialog.chooseFolder).toHaveBeenCalledWith('/from')
		expect(sink).not.toHaveBeenCalled()
	})

	it('reports a refused copy', async () => {
		vi.stubGlobal('navigator', {clipboard: {writeText: () => Promise.reject(new Error('not allowed'))}})
		await expect(copyText('one')).resolves.toBe(false)
		expect(sink).toHaveBeenCalledExactlyOnceWith('error', 'Could not copy that.', 'copied')
	})
})

describe('adding a link from Downloads', () => {
	const LINK = 'https://example.com/video'

	async function addLink(outcome: 'placed' | 'asked' | 'not-added'): Promise<ReturnType<typeof vi.fn>> {
		const onOpenChange = vi.fn()
		useAppStore.setState({quickDownload: vi.fn().mockResolvedValue(outcome)})
		render(
			<TooltipProvider>
				<QueueQuickAddDialog open onOpenChange={onOpenChange} />
			</TooltipProvider>
		)
		await setupUser().type(screen.getByTestId('queue-quick-add-url'), `${LINK}{Enter}`)
		await waitFor(() => expect(screen.getByTestId('queue-quick-add-confirm')).not.toHaveAttribute('aria-disabled', 'true'))
		return onOpenChange
	}

	it('keeps a link that was not added, with the dialog open', async () => {
		const onOpenChange = await addLink('not-added')
		expect(onOpenChange).not.toHaveBeenCalled()
		expect(screen.getByTestId('queue-quick-add-url')).toHaveValue(LINK)
	})

	it('closes once the link is a row, or a question is asked about it', async () => {
		expect(await addLink('asked')).toHaveBeenCalledExactlyOnceWith(false)
	})
})
