import type {AppApi} from '@shared/api.js'
import {ok} from '@shared/result.js'
import type {ExploreTabsState, ExploreViewState, WarmUpOutput} from '@shared/types.js'

/** Narrow contract of the `AppApi` surface that the Android app genuinely implements. */
export type AndroidAppApi = {
	app: Pick<AppApi['app'], 'warmUp'>
	downloads: Pick<AppApi['downloads'], 'probe' | 'probeCancel' | 'probeCancelOwned' | 'cancel'>
	settings: Pick<AppApi['settings'], 'get' | 'update'>
	links: AppApi['links']
	events: Pick<AppApi['events'], 'onOpenedLink'>
	shell: Pick<AppApi['shell'], 'openFolder' | 'openExternal'>
	logs: Pick<AppApi['logs'], 'saveDiagnostics'>
	dialog: Pick<AppApi['dialog'], 'chooseFolder' | 'chooseFile'>
	queue: AppApi['queue']
	explore: AppApi['explore']
	updater: AppApi['updater']
}

export function createNativeWarmUpOutput(ytDlpVersion: string): WarmUpOutput {
	const ytDlpPath = `chaquopy:yt-dlp@${ytDlpVersion}`
	return {
		completed: true,
		dependencies: {
			'yt-dlp': {id: 'yt-dlp', state: 'runnable', source: {kind: 'managed', channel: 'stable', provider: 'github', url: ''}, resolvedPath: ytDlpPath, versionOutput: ytDlpVersion, attempts: []},
			ffmpeg: {id: 'ffmpeg', state: 'runnable', source: {kind: 'systemPath', path: 'android:media-muxer'}, resolvedPath: 'android:media-muxer', attempts: []},
			ffprobe: {id: 'ffprobe', state: 'runnable', source: {kind: 'systemPath', path: 'android:media-extractor'}, resolvedPath: 'android:media-extractor', attempts: []}
		},
		blockingFailures: [],
		cancelled: false
	}
}

const EMPTY_EXPLORE_STATE: ExploreViewState = {url: '', title: '', canGoBack: false, canGoForward: false, loading: false, signedIn: false, error: null, adBlock: 'unavailable', adBlockCount: 0}

const EMPTY_EXPLORE_TABS: ExploreTabsState = {activeTabId: '', tabs: []}

const noopUnsubscribe = (): (() => void) => () => undefined

/** Honest empty Explore bridge used when the native `CreelboxExplore` plugin is absent. */
export function createUnavailableExploreApi(): AppApi['explore'] {
	return {
		navigate: () => Promise.resolve(ok(undefined)),
		tabCommand: () => Promise.resolve(ok(EMPTY_EXPLORE_TABS)),
		setBounds: () => Promise.resolve(ok(undefined)),
		setVisible: () => Promise.resolve(ok(undefined)),
		setActive: () => Promise.resolve(ok(undefined)),
		setMuted: () => Promise.resolve(ok(undefined)),
		signOut: () => Promise.resolve(ok(undefined)),
		getState: () => Promise.resolve(ok(EMPTY_EXPLORE_STATE)),
		getTabs: () => Promise.resolve(ok(EMPTY_EXPLORE_TABS)),
		capture: () => Promise.resolve(ok(null)),
		onStateChanged: noopUnsubscribe,
		onTabsChanged: noopUnsubscribe,
		onPointerInView: noopUnsubscribe,
		onLinkAction: noopUnsubscribe
	}
}
