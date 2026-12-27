import {cleanup, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {App} from '@renderer/App.js'
import {ExploreSniffer} from '@renderer/components/explore/ExploreSniffer.js'
import {ExploreTabStrip} from '@renderer/components/explore/ExploreTabStrip.js'
import {hasBlockingOverlay} from '@renderer/components/explore/exploreLayout.js'
import {RepairPanel} from '@renderer/components/system/RepairPanel.js'
import {AlertDialog, AlertDialogContent, AlertDialogDescription, AlertDialogTitle} from '@renderer/components/ui/alert-dialog.js'
import {Dialog, DialogContent, DialogDescription, DialogTitle} from '@renderer/components/ui/dialog.js'
import {Tooltip, TooltipContent, TooltipProvider, TooltipTrigger} from '@renderer/components/ui/tooltip.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {ZOOM_MAX} from '@shared/schemas.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'
import {setupUser} from '../helpers/userEvent.js'

function resetStore(): void {
	Object.assign(window, {appApi: buildMockAppApi()})
	useAppStore.setState({initialize: vi.fn(async () => undefined), initialized: false, splashDismissed: false, uiZoom: 1, warmupBlocking: [], warmupDiagnostics: null, warmupProgress: null})
}

beforeEach(resetStore)
afterEach(cleanup)

describe('IMP-054 panels, dialogs, overlays, zoom, and tooltip hover', () => {
	it('M-113: caps DialogContent and AlertDialogContent height to the viewport and enables scrolling', () => {
		render(
			<>
				<Dialog open>
					<DialogContent data-testid="test-dialog">
						<DialogTitle>Tall dialog</DialogTitle>
						<DialogDescription>Scrollable body</DialogDescription>
					</DialogContent>
				</Dialog>
				<AlertDialog open>
					<AlertDialogContent data-testid="test-alert-dialog">
						<AlertDialogTitle>Tall alert</AlertDialogTitle>
						<AlertDialogDescription>Scrollable alert body</AlertDialogDescription>
					</AlertDialogContent>
				</AlertDialog>
			</>
		)

		const dialog = screen.getByTestId('test-dialog')
		const alertDialog = screen.getByTestId('test-alert-dialog')
		expect(dialog.className).toContain('max-h-[calc(100dvh-2rem)]')
		expect(dialog.className).toContain('overflow-y-auto')
		expect(alertDialog.className).toContain('max-h-[calc(100dvh-2rem)]')
		expect(alertDialog.className).toContain('overflow-y-auto')
	})

	it('M-103: renders ExploreSniffer as a blocking dialog sheet in overlay mode', () => {
		render(<ExploreSniffer overlay sniff={{url: 'https://example.com', status: 'ready', items: [], selected: []}} profileName="Default" onClose={vi.fn()} onToggle={vi.fn()} onDownloadOne={vi.fn()} onDownloadSelected={vi.fn()} />)

		expect(screen.getByRole('dialog')).toBeInTheDocument()
		expect(hasBlockingOverlay()).toBe(true)
	})

	it('M-111: marks app-content inert while startup splash is visible and focuses RepairPanel title', async () => {
		render(<App />)
		expect(screen.getByTestId('app-content')).toHaveAttribute('inert')
		cleanup()

		render(
			<RepairPanel
				blocking={['yt-dlp']}
				diagnostics={{
					'yt-dlp': {id: 'yt-dlp', state: 'failed', source: null, resolvedPath: null, failure: {kind: 'spawn_failed', message: 'spawn failed'}, attempts: []},
					ffmpeg: {id: 'ffmpeg', state: 'runnable', source: null, resolvedPath: null, attempts: []},
					ffprobe: {id: 'ffprobe', state: 'runnable', source: null, resolvedPath: null, attempts: []}
				}}
			/>
		)

		await waitFor(() => {
			const heading = screen.getByTestId('repair-heading')
			expect(heading).toHaveFocus()
		})
	})

	// CSS zoom does not reach viewport units and media queries: the page grew
	// taller than the window, and dialogs and menus ran off screen.
	it('M-112: supports uiZoom up to 200% and leaves the scaling to the window, never to CSS', () => {
		expect(ZOOM_MAX).toBe(2)
		useAppStore.setState({uiZoom: 1.5, splashDismissed: true})
		render(<App />)

		expect(document.documentElement.style.zoom).toBe('')
		expect(screen.getByTestId('app-root').getAttribute('style')).toBeNull()
	})

	it('changes the interface size with the zoom keys, within its limits', () => {
		const {changeInterfaceSize} = useAppStore.getState()
		changeInterfaceSize('larger')
		expect(useAppStore.getState().uiZoom).toBeCloseTo(1.1)
		changeInterfaceSize('smaller')
		changeInterfaceSize('smaller')
		expect(useAppStore.getState().uiZoom).toBeCloseTo(0.9)
		for (let i = 0; i < 20; i++) changeInterfaceSize('larger')
		expect(useAppStore.getState().uiZoom).toBe(ZOOM_MAX)
		changeInterfaceSize('reset')
		expect(useAppStore.getState().uiZoom).toBe(1)
	})

	it('M-290: ExploreTabStrip uses roving tabIndex and moves focus with ArrowRight/ArrowLeft/Home/End', async () => {
		const user = setupUser()
		const tabs = [
			{id: 'a', url: 'https://a.example', title: 'Alpha', atHome: false, muted: false},
			{id: 'b', url: 'https://b.example', title: 'Beta', atHome: false, muted: false},
			{id: 'c', url: 'https://c.example', title: 'Gamma', atHome: false, muted: false}
		]
		const onSelect = vi.fn()
		render(<ExploreTabStrip tabs={tabs} activeId="a" onSelect={onSelect} onClose={vi.fn()} onOpen={vi.fn()} />)

		const tabA = screen.getByTestId('explore-tab-a')
		const tabB = screen.getByTestId('explore-tab-b')
		const tabC = screen.getByTestId('explore-tab-c')
		expect(tabA).toHaveAttribute('tabindex', '0')
		expect(tabB).toHaveAttribute('tabindex', '-1')
		expect(tabC).toHaveAttribute('tabindex', '-1')

		tabA.focus()
		await user.keyboard('{ArrowRight}')
		expect(tabB).toHaveFocus()
		await user.keyboard('{End}')
		expect(tabC).toHaveFocus()
		await user.keyboard('{Home}')
		expect(tabA).toHaveFocus()
		await user.keyboard('{ArrowLeft}')
		expect(tabC).toHaveFocus()
	})

	it('M-291: TooltipContent allows pointer interaction by default so hints stay open when hovered', () => {
		render(
			<TooltipProvider>
				<Tooltip open>
					<TooltipTrigger>Trigger</TooltipTrigger>
					<TooltipContent data-testid="hover-hint">Helpful text</TooltipContent>
				</Tooltip>
			</TooltipProvider>
		)

		const hint = screen.getByTestId('hover-hint')
		expect(hint.className).toContain('pointer-events-auto')
	})
})
