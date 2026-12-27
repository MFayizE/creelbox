import {readFileSync} from 'node:fs'
import path from 'node:path'
import {cleanup, fireEvent, render, screen} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {DownloadsScreen} from '../src/ui/DownloadsScreen.js'
import {ExploreScreen} from '../src/ui/ExploreScreen.js'
import {PullScreen} from '../src/ui/PullScreen.js'
import {SettingsScreen} from '../src/ui/SettingsScreen.js'

afterEach(cleanup)

const RUNTIME_PATH = path.resolve(__dirname, '../src/bridge/capacitorRuntime.ts')

function makeItem(status: QueueItem['status']): QueueItem {
	return {
		id: `item-${status}`,
		url: 'https://www.youtube.com/watch?v=abc12345678',
		title: `Video ${status}`,
		thumbnail: '',
		status,
		progressPercent: status === QUEUE_STATUS.running ? 45 : 0,
		formatLabel: '1080p · H.264',
		lane: 'normal',
		progressDetail: null,
		lastStatus: null,
		error: null,
		outputDir: 'Downloads/Creelbox',
		addedAt: Date.now()
	} as unknown as QueueItem
}

describe('IMP-057 Android UI & accessibility', () => {
	it('renders an SVG icon inside every download status badge (M-302 / OD-031)', () => {
		const items = [makeItem(QUEUE_STATUS.running), makeItem(QUEUE_STATUS.done), makeItem(QUEUE_STATUS.error), makeItem(QUEUE_STATUS.cancelled), makeItem(QUEUE_STATUS.pausedActive), makeItem(QUEUE_STATUS.pending), makeItem(QUEUE_STATUS.needsChoice)]
		const {container} = render(<DownloadsScreen items={items} searchOpen={false} isOffline={false} onSelectItem={vi.fn()} onPause={vi.fn()} onResume={vi.fn()} onRetry={vi.fn()} onBulk={vi.fn()} onOpenBulk={vi.fn()} onGoToPull={vi.fn()} />)
		const badges = container.querySelectorAll('.cb-badge')
		expect(badges.length).toBe(items.length)
		for (const badge of badges) {
			expect(badge.querySelector('svg'), `badge "${badge.textContent}" missing icon`).not.toBeNull()
		}
	})

	it('renders Settings screen title as an h1 heading (M-302)', () => {
		render(
			<SettingsScreen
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
		expect(screen.getByRole('heading', {level: 1, name: 'Settings'})).toBeTruthy()
	})

	it('triggers Quick Pull when pressing Enter in the URL field (M-302)', () => {
		const onQuickPull = vi.fn()
		render(
			<PullScreen
				urlText="https://www.youtube.com/watch?v=abc12345678"
				onUrlTextChange={vi.fn()}
				activeProfile={{id: 'best', name: 'Best', codec: 'AV1', tier: 'best', res: 'Best quality', opt: 'best', subfolder: '', icon: 'film'}}
				quickProfiles={[]}
				saveFolderLabel="Downloads/Creelbox"
				activeJob={null}
				isOffline={false}
				readingPlaylist={false}
				onStopReading={vi.fn()}
				onSelectProfile={vi.fn()}
				onOpenProfilePicker={vi.fn()}
				onManageProfiles={vi.fn()}
				onQuickPull={onQuickPull}
				onInteractive={vi.fn()}
				onOpenQueueItem={vi.fn()}
			/>
		)
		const input = screen.getByLabelText('Video or playlist links')
		fireEvent.keyDown(input, {key: 'Enter', shiftKey: false})
		expect(onQuickPull).toHaveBeenCalledWith(['https://www.youtube.com/watch?v=abc12345678'])
	})

	it('renders Explore toast inside .cb-exp-wrap above the Explore dock (M-300)', () => {
		const prevRo = globalThis.ResizeObserver
		globalThis.ResizeObserver = class {
			observe() {}
			disconnect() {}
			unobserve() {}
		} as unknown as typeof ResizeObserver
		try {
			const exploreApi = {setActive: vi.fn(async () => {}), setVisible: vi.fn(async () => {}), setBounds: vi.fn(async () => {}), navigate: vi.fn(async () => {})}
			;(window as {appApi?: unknown}).appApi = {explore: exploreApi}
			const {container} = render(
				<ExploreScreen
					overlayOpen={false}
					viewState={{url: 'https://vimeo.com/', title: 'Vimeo', canGoBack: false, canGoForward: false, loading: false, signedIn: false, error: null, adBlock: 'on', adBlockCount: 0}}
					tabsState={{tabs: [{id: 't1', title: 'Vimeo', url: 'https://vimeo.com/', atHome: false, muted: false}], activeTabId: 't1'}}
					detectedLinks={[]}
					hasCookies={false}
					searchEngine="DuckDuckGo"
					toast={<div className="cb-toast in-explore">Pulled</div>}
					onQuickPullUrl={vi.fn()}
					onOpenSniffSheet={vi.fn()}
					onOpenTabsSheet={vi.fn()}
					onToggleAdBlock={vi.fn()}
					onOpenCookiesSettings={vi.fn()}
					onOpenSettings={vi.fn()}
				/>
			)
			const wrap = container.querySelector('.cb-exp-wrap')
			expect(wrap?.querySelector('.cb-toast')).not.toBeNull()
		} finally {
			globalThis.ResizeObserver = prevRo
		}
	})

	it('uses exact light background colour #f6faf7 for light status bar (M-301)', () => {
		const src = readFileSync(RUNTIME_PATH, 'utf8')
		expect(src).toContain('#f6faf7')
		expect(src).not.toContain('#f8faf8')
	})
})
