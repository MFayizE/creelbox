import {readFileSync} from 'node:fs'
import path from 'node:path'
import postcss from 'postcss'
import {cleanup, fireEvent, render, screen} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {BottomSheet} from '../src/ui/BottomSheet.js'
import {DownloadsScreen} from '../src/ui/DownloadsScreen.js'
import {displayExploreHost, ExploreScreen} from '../src/ui/ExploreScreen.js'
import {InteractiveSheet} from '../src/ui/InteractiveSheet.js'
import {SettingsScreen} from '../src/ui/SettingsScreen.js'

afterEach(cleanup)

const CSS_PATH = path.resolve(__dirname, '../src/ui/androidPrototype.css')

function makeQueueItem(overrides: Partial<QueueItem> & {id: string; status: QueueItem['status']}): QueueItem {
	return {
		url: 'https://www.youtube.com/watch?v=abc12345678',
		title: `Video ${overrides.id}`,
		thumbnail: '',
		progressPercent: overrides.status === QUEUE_STATUS.running ? 42 : 0,
		formatLabel: '1080p · H.264',
		lane: 'normal',
		progressDetail: null,
		lastStatus: null,
		error: null,
		outputDir: 'Downloads/Creelbox',
		addedAt: Date.now(),
		...overrides
	} as unknown as QueueItem
}

function stubResizeObserver(): () => void {
	const prev = globalThis.ResizeObserver
	globalThis.ResizeObserver = class {
		observe() {}
		disconnect() {}
		unobserve() {}
	} as unknown as typeof ResizeObserver
	return () => {
		globalThis.ResizeObserver = prev
	}
}

describe('IMP-058 Android states, focus, and messages', () => {
	it('sets aria-pressed on active filter chips and theme segmented buttons (M-119)', () => {
		render(<DownloadsScreen items={[]} searchOpen={false} isOffline={false} onSelectItem={vi.fn()} onPause={vi.fn()} onResume={vi.fn()} onRetry={vi.fn()} onBulk={vi.fn()} onOpenBulk={vi.fn()} onGoToPull={vi.fn()} />)
		const allChip = screen.getByRole('button', {name: 'All'})
		const failedChip = screen.getByRole('button', {name: 'Failed'})
		expect(allChip.getAttribute('aria-pressed')).toBe('true')
		expect(failedChip.getAttribute('aria-pressed')).toBe('false')
		fireEvent.click(failedChip)
		expect(failedChip.getAttribute('aria-pressed')).toBe('true')
		expect(allChip.getAttribute('aria-pressed')).toBe('false')

		cleanup()
		render(
			<SettingsScreen
				initialSection="media"
				themeMode="dark"
				onThemeModeChange={vi.fn()}
				prefs={{wifiOnly: false, showExplore: true, searchEngine: 'DuckDuckGo'}}
				onUpdatePrefs={vi.fn()}
				saveFolderLabel="Downloads/Creelbox"
				onChooseSaveFolder={vi.fn(async () => {})}
				cookiesFilePath={null}
				onChooseCookieFile={vi.fn(async () => {})}
				onClearCookieFile={vi.fn(async () => {})}
				onRequestSignOutExplore={vi.fn()}
				ytDlpVersion="2026.12.06"
				onOpenFolder={vi.fn()}
				askFirst={vi.fn()}
				onToast={vi.fn()}
				onClose={vi.fn()}
			/>
		)
		expect(screen.getByRole('button', {name: 'Dark'}).getAttribute('aria-pressed')).toBe('true')
		expect(screen.getByRole('button', {name: 'Light'}).getAttribute('aria-pressed')).toBe('false')
	})

	it('moves focus into BottomSheet on open and restores focus on close (M-120)', () => {
		const {rerender} = render(
			<>
				<button type="button">Trigger</button>
				<BottomSheet open={false} title="Options" onClose={vi.fn()}>
					<p>Body</p>
				</BottomSheet>
			</>
		)
		const trigger = screen.getByRole('button', {name: 'Trigger'})
		trigger.focus()
		expect(document.activeElement).toBe(trigger)

		rerender(
			<>
				<button type="button">Trigger</button>
				<BottomSheet open={true} title="Options" onClose={vi.fn()}>
					<p>Body</p>
				</BottomSheet>
			</>
		)
		const dialog = screen.getByRole('dialog', {name: 'Options'})
		expect(dialog.contains(document.activeElement)).toBe(true)

		rerender(
			<>
				<button type="button">Trigger</button>
				<BottomSheet open={false} title="Options" onClose={vi.fn()}>
					<p>Body</p>
				</BottomSheet>
			</>
		)
		expect(document.activeElement).toBe(trigger)
	})

	it('exposes progressbar role and value on active download bars (M-122)', () => {
		render(<DownloadsScreen items={[makeQueueItem({id: '1', status: QUEUE_STATUS.running, progressPercent: 42})]} searchOpen={false} isOffline={false} onSelectItem={vi.fn()} onPause={vi.fn()} onResume={vi.fn()} onRetry={vi.fn()} onBulk={vi.fn()} onOpenBulk={vi.fn()} onGoToPull={vi.fn()} />)
		const bar = screen.getByRole('progressbar')
		expect(bar.getAttribute('aria-valuenow')).toBe('42')
		expect(bar.getAttribute('aria-valuemin')).toBe('0')
		expect(bar.getAttribute('aria-valuemax')).toBe('100')
	})

	it('shows loading indicator, reload button, and error notice in Explore (M-123)', () => {
		const restoreRo = stubResizeObserver()
		try {
			const exploreApi = {setActive: vi.fn(async () => {}), setVisible: vi.fn(async () => {}), setBounds: vi.fn(async () => {}), navigate: vi.fn(async () => {})}
			;(window as {appApi?: unknown}).appApi = {explore: exploreApi}
			render(
				<ExploreScreen
					overlayOpen={false}
					viewState={{url: 'https://vimeo.com/123', title: 'Vimeo', canGoBack: false, canGoForward: false, loading: true, signedIn: false, error: 'load', adBlock: 'on', adBlockCount: 0}}
					tabsState={{tabs: [{id: 't1', title: 'Vimeo', url: 'https://vimeo.com/123', atHome: false, muted: false}], activeTabId: 't1'}}
					detectedLinks={[]}
					hasCookies={false}
					searchEngine="DuckDuckGo"
					onQuickPullUrl={vi.fn()}
					onOpenSniffSheet={vi.fn()}
					onOpenTabsSheet={vi.fn()}
					onToggleAdBlock={vi.fn()}
					onOpenCookiesSettings={vi.fn()}
					onOpenSettings={vi.fn()}
				/>
			)
			expect(screen.getAllByRole('button', {name: 'Reload page'}).length).toBeGreaterThanOrEqual(2)
			expect(screen.getByRole('alert')).toBeTruthy()
		} finally {
			restoreRo()
		}
	})

	it('displays only the hostname when Explore address input is at rest (M-124)', () => {
		expect(displayExploreHost('https://www.youtube.com/watch?v=abc12345678')).toBe('youtube.com')
		expect(displayExploreHost('https://vimeo.com/76979871')).toBe('vimeo.com')
		expect(displayExploreHost('')).toBe('')
	})

	it('keeps .cb-sniff-pill touch target >= 48px high (M-129)', () => {
		const root = postcss.parse(readFileSync(CSS_PATH, 'utf8'), {from: CSS_PATH})
		let minHeight: string | undefined
		root.walkRules(rule => {
			if (rule.selectors.some(s => s.trim() === '.cb-sniff-pill')) {
				rule.walkDecls('min-height', decl => {
					minHeight = decl.value.trim()
				})
			}
		})
		expect(minHeight).toBe('48px')
	})

	it('filters playlist All button to visible entries and shows empty filter message (M-298)', async () => {
		const entries = Array.from({length: 8}, (_, i) => ({id: `v${i + 1}`, videoId: `v${i + 1}`, title: i < 2 ? `Alpha ${i + 1}` : `Beta ${i + 1}`, url: `https://www.youtube.com/watch?v=v${i + 1}`, thumbnail: '', playlistIndex: i + 1}))
		const probe = {kind: 'playlist' as const, extractor: 'youtube:tab', extractorKey: 'YoutubeTab', webpageUrl: 'https://www.youtube.com/playlist?list=PL1', isAudioOnlySource: false, isMultiVideo: false, playlistId: 'PL1', playlistTitle: 'Mix', entries}
		render(<InteractiveSheet url={probe.webpageUrl} initialProbe={probe} defaultOpt="best" defaultTier="1080" defaultAudioOnly={false} saveFolderLabel="Downloads/Creelbox" renderError={() => null} onClose={vi.fn()} onQueue={vi.fn()} />)
		const filter = await screen.findByLabelText('Filter playlist videos')
		fireEvent.change(filter, {target: {value: 'nomatchxyz'}})
		expect(screen.getByText(/No videos match/i)).toBeTruthy()
		fireEvent.click(screen.getByRole('button', {name: 'Clear filter'}))
		expect(screen.getByText('Alpha 1')).toBeTruthy()

		fireEvent.click(screen.getByRole('button', {name: 'None'}))
		fireEvent.change(filter, {target: {value: 'Alpha'}})
		fireEvent.click(screen.getByRole('button', {name: 'All'}))
		expect(screen.getByText(/2 of 8 selected/i)).toBeTruthy()
	})
})
