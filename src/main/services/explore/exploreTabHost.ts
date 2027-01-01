import type {WebContentsView} from 'electron'
import log from 'electron-log/main.js'
import type {ExploreAdBlockStatus, ExploreTabItem, ExploreTabsState, ExploreViewError, ExploreViewState, UiTheme} from '@shared/schemas.js'
import {isExploreAddress, type ExploreAddressScope} from '@shared/sites/exploreAddress.js'
import {buildIdleUnloadSnapshot, idleUnloadKeepReason, type IdleUnloadRule, type IdleUnloadSnapshot} from './exploreIdleUnload.js'
import {restorablePage, type LastPageRecorder, type LastPageScope} from './exploreLastPage.js'
import {NO_PAGE, displayUrl, hostOf} from './exploreViewState.js'

const logger = log.scope('explore-view')

export const EXPLORE_DARK_VIEW_BG = '#0f0f0f'
export const EXPLORE_LIGHT_VIEW_BG = '#ffffff'
const SNAPSHOT_JPEG_QUALITY = 85

export function isExploreDarkTheme(uiTheme: UiTheme | undefined, systemPrefersDark: boolean): boolean {
	if (uiTheme === 'dark') return true
	if (uiTheme === 'light') return false
	return systemPrefersDark
}

export function resolveExploreViewBackgroundColor(dark: boolean): string {
	return dark ? EXPLORE_DARK_VIEW_BG : EXPLORE_LIGHT_VIEW_BG
}

export interface ExploreHostTab {
	id: string
	url: string
	title: string
	atHome: boolean
	muted: boolean
	view: WebContentsView | null
	closing: boolean
	snapshot: IdleUnloadSnapshot | null
	navigationSeq: number
	resumeUrl: string | null
	error: ExploreViewError | null
	proxyRefused: boolean
	mediaPlaying: boolean
	needsThemeReload: boolean
}

export function createHostTab(id: string, opts: {url?: string; title?: string; atHome?: boolean} = {}): ExploreHostTab {
	const url = opts.url ?? ''
	return {id, url, title: opts.title ?? '', atHome: opts.atHome ?? url === '', muted: false, view: null, closing: false, snapshot: null, navigationSeq: 0, resumeUrl: null, error: null, proxyRefused: false, mediaPlaying: false, needsThemeReload: false}
}

export function toPublicTab(tab: ExploreHostTab): ExploreTabItem {
	return {id: tab.id, title: tab.title, url: tab.url, atHome: tab.atHome, muted: tab.muted}
}

export function sameTabsState(a: ExploreTabsState, b: ExploreTabsState): boolean {
	if (a.activeTabId !== b.activeTabId || a.tabs.length !== b.tabs.length) return false
	for (let i = 0; i < a.tabs.length; i++) {
		const left = a.tabs[i]
		const right = b.tabs[i]
		if (!left || !right) return false
		if (left.id !== right.id || left.title !== right.title || left.url !== right.url || left.atHome !== right.atHome || left.muted !== right.muted) return false
	}
	return true
}

export function nextActiveTabAfterClose(tabs: readonly ExploreHostTab[], closingId: string, activeId: string): {remaining: ExploreHostTab[]; nextActiveId: string} | null {
	const index = tabs.findIndex(tab => tab.id === closingId)
	if (index < 0) return null
	const remaining = tabs.filter(tab => tab.id !== closingId)
	if (remaining.length === 0) return null
	if (closingId !== activeId) return {remaining, nextActiveId: activeId}
	const neighbor = remaining[Math.min(index, remaining.length - 1)]
	return {remaining, nextActiveId: neighbor?.id ?? remaining[0].id}
}

export function clearTabsForSignOut(tabs: readonly ExploreHostTab[]): void {
	for (const tab of tabs) {
		tab.resumeUrl = null
		tab.snapshot = null
		if (!tab.view) {
			tab.url = ''
			tab.title = ''
		}
	}
}

export function releaseHostTabView(tab: ExploreHostTab, view: WebContentsView, win: {isDestroyed(): boolean; contentView: {removeChildView(v: WebContentsView): void}}, isAttached: boolean): void {
	tab.view = null
	tab.error = null
	tab.proxyRefused = false
	tab.resumeUrl = null
	tab.mediaPlaying = false
	tab.needsThemeReload = false
	if (isAttached && !win.isDestroyed()) win.contentView.removeChildView(view)
	const wc = view.webContents
	if (wc && !wc.isDestroyed()) {
		wc.setAudioMuted(true)
		wc.stop()
		wc.close()
	}
}

export function buildExploreViewState(tab: ExploreHostTab, signedIn: boolean, adBlock: ExploreAdBlockStatus, adBlockCount: number): ExploreViewState {
	const wc = tab.view?.webContents
	if (tab.atHome || !wc || wc.isDestroyed() || tab.proxyRefused) {
		return {...NO_PAGE, signedIn, error: tab.atHome ? null : tab.error, adBlock, adBlockCount}
	}
	return {url: displayUrl(wc.getURL()), title: wc.getTitle(), canGoBack: wc.navigationHistory.canGoBack(), canGoForward: wc.navigationHistory.canGoForward(), loading: wc.isLoading(), signedIn, error: tab.error, adBlock, adBlockCount}
}

export async function captureTabPage(tab: ExploreHostTab, visible: boolean): Promise<string | null> {
	const wc = tab.view?.webContents
	if (tab.atHome || !wc || wc.isDestroyed() || !visible || tab.error !== null) return null
	try {
		const image = await wc.capturePage()
		if (image.isEmpty()) return null
		return `data:image/jpeg;base64,${image.toJPEG(SNAPSHOT_JPEG_QUALITY).toString('base64')}`
	} catch {
		return null
	}
}

export function loadUrlIntoTab(tab: ExploreHostTab, wc: {isDestroyed(): boolean; loadURL(url: string): Promise<void>; navigationHistory: {clear(): void}}, url: string, seq: number, clearHistory: boolean): void {
	void wc
		.loadURL(url)
		.catch(() => undefined)
		.finally(() => {
			if (clearHistory && tab.navigationSeq === seq && !wc.isDestroyed()) wc.navigationHistory.clear()
		})
}

export function unloadIdleHostTabs(tabs: readonly ExploreHostTab[], rule: IdleUnloadRule, lastPageScope: LastPageScope): void {
	for (const tab of tabs) {
		const view = tab.view
		if (!view || tab.closing) continue
		const wc = view.webContents
		if (wc.isDestroyed()) continue
		const keep = idleUnloadKeepReason({url: wc.getURL(), loading: wc.isLoading(), error: tab.error !== null, proxyRefused: tab.proxyRefused, mediaPlaying: tab.mediaPlaying}, rule)
		if (keep !== null) {
			logger.info('explore view kept while away', {reason: keep})
			continue
		}
		const built = buildIdleUnloadSnapshot(wc.navigationHistory.getAllEntries(), wc.navigationHistory.getActiveIndex(), lastPageScope)
		if (built.kind === 'keep') {
			logger.info('explore view kept while away', {reason: built.reason})
			continue
		}
		tab.snapshot = built.snapshot
		tab.closing = true
		logger.info('explore view unloading', {entries: built.snapshot.entries.length, dropped: built.dropped})
		wc.close({waitForBeforeUnload: true})
	}
}

export function applyThemeToHostTabs(tabs: readonly ExploreHostTab[], activeTabId: string, visible: boolean, dark: boolean, changed: boolean, reloadActive: (tab: ExploreHostTab, view: WebContentsView) => void): void {
	const backgroundColor = resolveExploreViewBackgroundColor(dark)
	for (const tab of tabs) {
		if (!tab.view) continue
		tab.view.setBackgroundColor?.(backgroundColor)
		if (!changed) continue
		const wc = tab.view.webContents
		if (tab.proxyRefused || wc.isDestroyed() || wc.getURL() === '') continue
		if (tab.id === activeTabId && !tab.atHome && visible) {
			tab.needsThemeReload = false
			reloadActive(tab, tab.view)
		} else {
			tab.needsThemeReload = true
		}
	}
}

export function reconcileTabLastPage(recorder: LastPageRecorder, scope: LastPageScope, stored: string | undefined, closedUrl: string | undefined, nextActive: ExploreHostTab): void {
	if (closedUrl !== undefined && stored !== undefined && stored === restorablePage(closedUrl, scope)) {
		const replacement = nextActive.atHome ? null : restorablePage(nextActive.url, scope)
		if (replacement !== null) recorder.record(replacement)
		else recorder.clear()
		return
	}
	if (!nextActive.atHome && nextActive.url !== '') recorder.record(nextActive.url)
}

export async function waitForSessionProxy(whenReady: () => Promise<void>): Promise<void> {
	let awaited: Promise<void>
	do {
		awaited = whenReady()
		await awaited
	} while (awaited !== whenReady())
}

export function resolveAllowedAddress(url: string, scope: ExploreAddressScope): string | null {
	if (!isExploreAddress(url, scope)) {
		logger.info('explore view refused a typed address', {host: hostOf(url) || '(none)'})
		return null
	}
	return new URL(url).href
}

export async function raceWithTimeout(work: Promise<void>, timeoutMs: number): Promise<void> {
	let timer: NodeJS.Timeout | undefined
	const waited = new Promise<void>(resolve => {
		timer = setTimeout(resolve, timeoutMs)
	})
	try {
		await Promise.race([work, waited])
	} finally {
		clearTimeout(timer)
	}
}
