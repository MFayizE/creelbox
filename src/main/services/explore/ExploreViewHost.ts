import {WebContentsView, type BrowserWindow, type Cookie, type Session, type WebContents} from 'electron'
import {exploreViewWebPreferences} from '@main/windowWebPreferences.js'
import log from 'electron-log/main.js'
import {isExploreAdBlockOn} from '@shared/exploreAdBlock.js'
import {isExploreIdleUnloadOn} from '@shared/exploreIdleUnload.js'
import {exploreZoomOf} from '@shared/exploreZoom.js'
import {hostMatches} from '@shared/sites/hostRules.js'
import {exploreAddressScope, type ExploreAddressScope} from '@shared/sites/exploreAddress.js'
import {siteById} from '@shared/sites/index.js'
import type {ExploreCookieScope} from '@shared/sites/exploreCookieScope.js'
import type {HostRule, SiteExplore, SiteId} from '@shared/sites/types.js'
import type {CommonSettings, ExploreNavigateCommand, ExploreTabCommand, ExploreTabsState, ExploreViewBounds, ExploreViewState} from '@shared/types.js'
import type {ExploreAdBlockStatus, ExploreViewError} from '@shared/schemas.js'
import type {ExploreSessionService} from '../ExploreSessionService.js'
import type {ExploreAdBlocker} from './ExploreAdBlocker.js'
import {buildIdleUnloadSnapshot, type IdleUnloadRule, type IdleUnloadSnapshot} from './exploreIdleUnload.js'
import {LastPageRecorder, startPage, type LastPageScope} from './exploreLastPage.js'
import {decideNavigation} from './exploreNavigationPolicy.js'
import {NO_PAGE, displayUrl, sameState} from './exploreViewState.js'
import {blankPage} from './exploreWebContents.js'
import {applyThemeToHostTabs, createHostTab, isExploreDarkTheme, nextActiveTabAfterClose, raceWithTimeout, reconcileTabLastPage, resolveAllowedAddress, resolveExploreViewBackgroundColor, sameTabsState, toPublicTab, unloadIdleHostTabs, waitForSessionProxy, type ExploreHostTab} from './exploreTabHost.js'
import {logBlockedPopup, wireTabViewEvents} from './exploreTabWiring.js'

const logger = log.scope('explore-view')

const SITE_ID: SiteId = 'youtube'
const SITE_SCOPE: ExploreCookieScope = {kind: 'site', siteId: SITE_ID}
const SIGNED_IN_DEBOUNCE_MS = 500
const USER_ACTIVATION_MS = 1_000
const SNAPSHOT_JPEG_QUALITY = 85
const AD_BLOCK_START_WAIT_MS = 3_000
const IDLE_UNLOAD_DELAY_MS = 300_000

export interface ExploreViewHostDeps {
	window: BrowserWindow
	session: Pick<ExploreSessionService, 'getSession' | 'whenReady' | 'hasAuthCookies' | 'verifySignedIn' | 'signOut'>
	settings: () => CommonSettings
	saveLastPage: (url: string | undefined) => void
	adBlock: Pick<ExploreAdBlocker, 'apply' | 'getStatus' | 'onStatusChange' | 'blockedCount' | 'resetBlockedCount'>
	homeUrlOverride?: string
	isPackaged: boolean
	emit: (state: ExploreViewState) => void
	emitTabs?: (tabs: ExploreTabsState) => void
	shouldUseDarkColors?: () => boolean
	onThemeUpdated?: (listener: () => void) => () => void
	pointerEntered: () => void
	linkMenu: (linkURL: string) => void
	idleUnloadDelayMs?: number
}

function requireExplore(siteId: SiteId): SiteExplore {
	const explore = siteById(siteId).explore
	if (!explore) throw new Error(`site ${siteId} has no Explore capability`)
	return explore
}

// The Explore browser: manages one WebContentsView per live tab on the Explore
// partition, attaching only the active non-home tab's view to the main window.
// Every navigation goes through the navigation policy and waits for proxy
// readiness; closing a tab destroys its WebContents immediately.
export class ExploreViewHost {
	private readonly explore = requireExplore(SITE_ID)
	readonly addressScope: ExploreAddressScope
	private readonly cookieHosts: readonly HostRule[]
	private readonly homeUrl: string
	private readonly overrideOrigin: string | undefined
	private readonly lastPageScope: LastPageScope
	private readonly lastPage: LastPageRecorder
	private readonly idleUnloadRule: IdleUnloadRule
	private tabSeq = 1
	private tabs: ExploreHostTab[] = [createHostTab('tab-1', {atHome: false})]
	private activeTabId = 'tab-1'
	private attachedView: WebContentsView | null = null
	private bounds: ExploreViewBounds | null = null
	private visible = false
	private active = false
	private windowClosed = false
	private signedIn = false
	private verifiedSignedOut = false
	private signedInRead = 0
	private cookieTimer: NodeJS.Timeout | undefined
	private detachCookies: (() => void) | null = null
	private cookiesWatched = false
	private detachTheme: (() => void) | null = null
	private lastResolvedDark: boolean | null = null
	private lastActivationAt = Number.NEGATIVE_INFINITY
	private lastEmitted: ExploreViewState | null = null
	private lastEmittedTabs: ExploreTabsState | null = null
	private pointerInView = false
	private idleTimer: NodeJS.Timeout | undefined

	constructor(private readonly deps: ExploreViewHostDeps) {
		this.cookieHosts = this.explore.cookieDomains.map(domain => ({kind: 'suffix', domain}))
		this.homeUrl = deps.homeUrlOverride ?? this.explore.homeUrl
		this.overrideOrigin = deps.homeUrlOverride === undefined ? undefined : new URL(deps.homeUrlOverride).origin
		this.addressScope = exploreAddressScope(this.explore)
		this.lastPageScope = this.overrideOrigin === undefined ? {kind: 'site', hosts: this.cookieHosts} : {kind: 'origin', origin: this.overrideOrigin}
		this.lastPage = new LastPageRecorder({scope: this.lastPageScope, read: () => deps.settings().exploreLastUrl, write: url => deps.saveLastPage(url)})
		this.idleUnloadRule = {scope: this.lastPageScope, paths: this.explore.idleUnloadPaths}
		this.lastResolvedDark = this.resolveDark()
		deps.adBlock.onStatusChange(() => this.emitState())
		this.detachTheme = deps.onThemeUpdated?.(() => this.applyThemeSetting()) ?? null
		deps.window.on('closed', () => {
			this.windowClosed = true
			this.detachTheme?.()
			this.detachTheme = null
			this.destroy()
		})
		deps.window.webContents.on('did-navigate', () => {
			void this.setVisible(false)
			this.setActive(false)
		})
	}

	private activeTab(): ExploreHostTab {
		return this.tabs.find(tab => tab.id === this.activeTabId) ?? this.tabs[0]
	}

	private resolveDark(): boolean {
		return isExploreDarkTheme(this.deps.settings().uiTheme, this.deps.shouldUseDarkColors?.() ?? false)
	}

	private applyViewBackground(view: WebContentsView, dark = this.resolveDark()): void {
		view.setBackgroundColor?.(resolveExploreViewBackgroundColor(dark))
	}

	setBounds(rect: ExploreViewBounds): void {
		const zoom = this.deps.window.webContents.getZoomFactor()
		const x = Math.round(rect.x * zoom)
		const y = Math.round(rect.y * zoom)
		this.bounds = {x, y, width: Math.max(0, Math.round((rect.x + rect.width) * zoom) - x), height: Math.max(0, Math.round((rect.y + rect.height) * zoom) - y)}
		this.attachedView?.setBounds(this.bounds)
	}

	setActive(active: boolean): void {
		this.active = active
		this.syncAudioAll()
		if (active) this.cancelIdleUnload()
		else this.armIdleUnload()
	}

	ownsWebContents(wc: WebContents): boolean {
		return this.tabs.some(tab => tab.view !== null && tab.view.webContents === wc)
	}

	async applyProxySetting(): Promise<void> {
		const live = this.tabs.filter((tab): tab is ExploreHostTab & {view: WebContentsView} => tab.view !== null)
		if (live.length === 0) return
		try {
			await this.deps.session.whenReady()
		} catch (err) {
			logger.warn('explore view proxy setting refused', {error: err instanceof Error ? err.message : String(err)})
			for (const tab of live) {
				if (tab.view) this.refuseProxy(tab, tab.view)
			}
			return
		}
		const currentActive = this.activeTab()
		if (currentActive.view && isExploreAdBlockOn(this.deps.settings()) && this.deps.adBlock.getStatus() === 'unavailable') {
			await this.startAdBlock(currentActive, currentActive.view)
		}
		// A stopped page in another tab comes back when the user opens that tab.
		if (currentActive.view && currentActive.proxyRefused) await this.resume(currentActive, currentActive.view)
	}

	private silent(tab: ExploreHostTab): boolean {
		return !this.active || tab.id !== this.activeTabId || tab.atHome || tab.muted
	}

	private syncAudio(tab: ExploreHostTab): void {
		const wc = tab.view?.webContents
		if (wc && !wc.isDestroyed()) wc.setAudioMuted(this.silent(tab))
	}

	private syncAudioAll(): void {
		for (const tab of this.tabs) this.syncAudio(tab)
	}

	setMuted(muted: boolean): void {
		const tab = this.activeTab()
		tab.muted = muted
		this.syncAudio(tab)
		this.emitTabs()
	}

	isMuted(): boolean {
		return this.activeTab().muted
	}

	private syncAttachedView(): void {
		const active = this.activeTab()
		const target = active.atHome ? null : active.view
		if (this.attachedView && this.attachedView !== target) {
			if (!this.deps.window.isDestroyed()) this.deps.window.contentView.removeChildView(this.attachedView)
			this.attachedView.setVisible(false)
			this.attachedView = null
		}
		if (!target || this.deps.window.isDestroyed()) return
		if (this.attachedView !== target) {
			this.deps.window.contentView.addChildView(target)
			this.attachedView = target
		}
		if (this.bounds) target.setBounds(this.bounds)
		target.setVisible(this.visible)
	}

	readonly isVisible = (): boolean => this.visible
	async setVisible(visible: boolean): Promise<void> {
		this.pointerInView = false
		if (!visible) {
			this.visible = false
			this.attachedView?.setVisible(false)
			return
		}
		if (!this.isEnabled()) {
			this.destroy()
			return
		}
		if (this.windowClosed) return
		this.visible = true
		const tab = this.activeTab()
		if (tab.atHome) {
			this.syncAttachedView()
			return
		}
		await this.activateTabContent(tab, true)
	}

	private async activateTabContent(tab: ExploreHostTab, bootBlankIfEmpty: boolean): Promise<void> {
		if (tab.view) {
			this.syncAttachedView()
			this.applyViewBackground(tab.view)
			if (tab.proxyRefused) await this.resume(tab, tab.view)
			else if (tab.needsThemeReload && tab.view.webContents.getURL() !== '') {
				tab.needsThemeReload = false
				await this.whenProxyReady(tab, tab.view, wc => wc.reload())
			}
			return
		}
		if (!bootBlankIfEmpty && tab.snapshot === null && tab.url === '') return
		const initialUrl = tab.snapshot !== null ? undefined : tab.url || undefined
		await this.bootTabView(tab, initialUrl)
	}

	private async bootTabView(tab: ExploreHostTab, initialUrl?: string): Promise<void> {
		const view = this.createViewForTab(tab)
		const seq = tab.navigationSeq
		await this.startAdBlock(tab, view)
		if (tab.view !== view || tab.navigationSeq !== seq || !this.tabs.includes(tab)) return
		if (initialUrl !== undefined) await this.loadInTab(tab, initialUrl)
		else await this.openStart(tab)
	}

	applyIdleUnloadSetting(): void {
		this.cancelIdleUnload()
		if (!this.active) this.armIdleUnload()
	}

	applyZoomSetting(): void {
		const factor = exploreZoomOf(this.deps.settings())
		for (const tab of this.tabs) {
			const wc = tab.view?.webContents
			if (wc && !wc.isDestroyed()) wc.setZoomFactor(factor)
		}
	}

	applyThemeSetting(): void {
		const dark = this.resolveDark()
		const changed = this.lastResolvedDark !== null && this.lastResolvedDark !== dark
		this.lastResolvedDark = dark
		applyThemeToHostTabs(this.tabs, this.activeTabId, this.visible, dark, changed, (tab, view) => {
			void this.whenProxyReady(tab, view, contents => contents.reload())
		})
	}

	async applyAdBlockSetting(): Promise<void> {
		const tab = this.activeTab()
		if (tab.view) await this.syncAdBlock(tab, tab.view)
		else if (this.tabs.some(candidate => candidate.view !== null)) await this.deps.adBlock.apply(isExploreAdBlockOn(this.deps.settings()))
		else this.emitState()
	}

	async navigate(command: ExploreNavigateCommand): Promise<void> {
		if (!this.isEnabled()) {
			this.destroy()
			return
		}
		const tab = this.activeTab()
		if (command.kind === 'address' || command.kind === 'home' || command.kind === 'reload') {
			if (!tab.view) {
				// While on Speed Dial (`tab.atHome`), ExploreViewport is unmounted so `this.visible` is false;
				// clicking a dial card or submitting an address still leaves Home and boots the tab's view.
				const canBootFromHome = tab.atHome && command.kind === 'address'
				if (!this.visible && !canBootFromHome) return
				if (command.kind === 'address') {
					const targetUrl = resolveAllowedAddress(command.url, this.addressScope)
					if (targetUrl === null) return
					tab.atHome = false
					tab.url = displayUrl(targetUrl)
					tab.title = ''
					this.syncAudio(tab)
					this.emitTabs()
					this.emitState()
					await this.bootTabView(tab, targetUrl)
					return
				}
				if (command.kind === 'home') {
					tab.atHome = false
					this.syncAudio(tab)
					this.emitTabs()
					await this.bootTabView(tab, this.homeUrl)
					return
				}
				return
			}
			if (tab.atHome) {
				tab.atHome = false
				const nextUrl = command.kind === 'address' ? resolveAllowedAddress(command.url, this.addressScope) : null
				if (nextUrl !== null) {
					tab.url = displayUrl(nextUrl)
					tab.title = ''
				}
				this.syncAttachedView()
				this.syncAudio(tab)
				this.emitTabs()
				this.emitState()
				if (tab.needsThemeReload && tab.view && !tab.proxyRefused && tab.view.webContents.getURL() !== '') {
					tab.needsThemeReload = false
					if (command.kind !== 'home' && command.kind !== 'address') await this.whenProxyReady(tab, tab.view, wc => wc.reload())
				}
			}
		}
		const view = tab.view
		if (!view) return
		tab.navigationSeq++
		switch (command.kind) {
			case 'home':
				return this.loadInTab(tab, this.homeUrl)
			case 'reload':
				if (tab.proxyRefused || view.webContents.getURL() === '') return this.resume(tab, view)
				return this.whenProxyReady(tab, view, wc => wc.reload())
			case 'back':
				return this.whenProxyReady(tab, view, wc => wc.navigationHistory.goBack())
			case 'forward':
				return this.whenProxyReady(tab, view, wc => wc.navigationHistory.goForward())
			case 'address':
				return this.loadTypedAddress(tab, command.url)
		}
	}

	async tabCommand(command: ExploreTabCommand): Promise<ExploreTabsState> {
		if (!this.isEnabled()) {
			this.destroy()
			return this.getTabs()
		}
		switch (command.kind) {
			case 'open': {
				let targetUrl: string | undefined
				if (command.url !== undefined) {
					const resolved = resolveAllowedAddress(command.url, this.addressScope)
					if (resolved === null) return this.getTabs()
					targetUrl = resolved
				}
				const previous = this.activeTab()
				const tab = createHostTab(`tab-${++this.tabSeq}`, {url: targetUrl, atHome: targetUrl === undefined})
				this.tabs = [...this.tabs, tab]
				this.activeTabId = tab.id
				this.syncAudio(previous)
				this.syncAttachedView()
				this.emitTabs()
				this.emitState()
				if (targetUrl !== undefined && this.visible) await this.bootTabView(tab, targetUrl)
				return this.getTabs()
			}
			case 'select': {
				const target = this.tabs.find(tab => tab.id === command.tabId)
				if (!target || target.id === this.activeTabId) return this.getTabs()
				const previous = this.activeTab()
				this.activeTabId = target.id
				this.syncAudio(previous)
				this.syncAudio(target)
				this.syncAttachedView()
				this.recordActiveTabLastPage(target)
				this.emitTabs()
				this.emitState()
				if (!target.atHome && this.visible) await this.activateTabContent(target, false)
				return this.getTabs()
			}
			case 'close': {
				const outcome = nextActiveTabAfterClose(this.tabs, command.tabId, this.activeTabId)
				if (!outcome) return this.getTabs()
				const closingTab = this.tabs.find(tab => tab.id === command.tabId)
				this.tabs = outcome.remaining
				const switched = outcome.nextActiveId !== this.activeTabId
				this.activeTabId = outcome.nextActiveId
				if (closingTab) this.destroyTabView(closingTab)
				const nextActive = this.activeTab()
				this.syncAttachedView()
				this.syncAudio(nextActive)
				reconcileTabLastPage(this.lastPage, this.lastPageScope, this.deps.settings().exploreLastUrl, closingTab?.url, nextActive)
				this.emitTabs()
				this.emitState()
				if (switched && !nextActive.atHome && this.visible) await this.activateTabContent(nextActive, false)
				return this.getTabs()
			}
			case 'home': {
				const tab = this.activeTab()
				tab.atHome = true
				this.syncAudio(tab)
				this.syncAttachedView()
				this.emitTabs()
				this.emitState()
				return this.getTabs()
			}
		}
	}

	getTabs(): ExploreTabsState {
		return {tabs: this.tabs.map(toPublicTab), activeTabId: this.activeTabId}
	}

	private recordActiveTabLastPage(tab: ExploreHostTab): void {
		if (tab.atHome || tab.url === '') return
		this.lastPage.record(tab.url)
	}

	private loadTypedAddress(tab: ExploreHostTab, url: string): Promise<void> {
		const targetUrl = resolveAllowedAddress(url, this.addressScope)
		return targetUrl === null ? Promise.resolve() : this.loadInTab(tab, targetUrl)
	}

	getState(): ExploreViewState {
		const tab = this.activeTab()
		const wc = tab.view?.webContents
		const adBlock = this.adBlockStatus()
		const adBlockCount = this.deps.adBlock.blockedCount()
		if (tab.atHome || !wc || wc.isDestroyed() || tab.proxyRefused) {
			return {...NO_PAGE, signedIn: this.signedIn, error: tab.atHome ? null : tab.error, adBlock, adBlockCount}
		}
		return {url: displayUrl(wc.getURL()), title: wc.getTitle(), canGoBack: wc.navigationHistory.canGoBack(), canGoForward: wc.navigationHistory.canGoForward(), loading: wc.isLoading(), signedIn: this.signedIn, error: tab.error, adBlock, adBlockCount}
	}

	async capture(): Promise<string | null> {
		const tab = this.activeTab()
		const wc = tab.view?.webContents
		if (tab.atHome || !wc || wc.isDestroyed() || !this.visible || tab.error !== null) return null
		try {
			const image = await wc.capturePage()
			if (image.isEmpty()) return null
			return `data:image/jpeg;base64,${image.toJPEG(SNAPSHOT_JPEG_QUALITY).toString('base64')}`
		} catch {
			return null
		}
	}

	readSignedIn(): void {
		if (this.tabs.some(tab => tab.view !== null) || this.deps.settings().exploreNoticeSeen !== true) return
		this.refreshSignedIn()
	}

	async signOut(): Promise<void> {
		try {
			await this.deps.session.signOut()
		} finally {
			this.lastPage.clear()
			for (const tab of this.tabs) {
				tab.resumeUrl = null
				tab.snapshot = null
				if (!tab.view) {
					tab.url = ''
					tab.title = ''
				}
			}
		}
		this.verifiedSignedOut = false
		this.setSignedIn(false)
		this.emitTabs()
		await Promise.all(this.tabs.filter(tab => tab.view && !tab.atHome).map(tab => this.loadInTab(tab, this.homeUrl)))
	}

	markSignedOutAfterVerify(): void {
		this.verifiedSignedOut = true
		this.setSignedIn(false)
		this.recheckVerifiedSignOut()
	}

	destroy(): void {
		this.cancelIdleUnload()
		this.unwatch()
		const hadView = this.tabs.some(tab => tab.view !== null)
		for (const tab of this.tabs) this.destroyTabView(tab)
		this.tabs = [createHostTab(`tab-${++this.tabSeq}`, {atHome: false})]
		this.activeTabId = this.tabs[0].id
		this.visible = false
		this.attachedView = null
		if (hadView) logger.info('explore view destroyed', {windowClosed: this.windowClosed})
		this.emitTabs()
		this.emitState()
	}

	private unwatch(): void {
		this.lastPage.flush()
		void this.deps.adBlock.apply(false)
		clearTimeout(this.cookieTimer)
		this.cookieTimer = undefined
		this.detachCookies?.()
		this.detachCookies = null
		this.cookiesWatched = false
	}

	private destroyTabView(tab: ExploreHostTab): void {
		tab.closing = false
		tab.snapshot = null
		const view = tab.view
		if (!view) return
		this.release(tab, view)
		if (!this.tabs.some(candidate => candidate.view !== null && candidate !== tab)) this.unwatch()
	}

	private release(tab: ExploreHostTab, view: WebContentsView): void {
		tab.view = null
		tab.error = null
		tab.proxyRefused = false
		tab.resumeUrl = null
		tab.mediaPlaying = false
		tab.needsThemeReload = false
		if (this.attachedView === view) {
			if (!this.deps.window.isDestroyed()) this.deps.window.contentView.removeChildView(view)
			this.attachedView = null
		}
		const wc: WebContents | undefined = view.webContents
		if (wc && !wc.isDestroyed()) {
			wc.setAudioMuted(true)
			wc.stop()
			wc.close()
		}
	}

	private armIdleUnload(): void {
		if (!this.tabs.some(tab => tab.view !== null) || this.idleTimer !== undefined || !isExploreIdleUnloadOn(this.deps.settings())) return
		this.idleTimer = setTimeout(() => {
			this.idleTimer = undefined
			this.idleUnload()
		}, this.deps.idleUnloadDelayMs ?? IDLE_UNLOAD_DELAY_MS)
	}

	private cancelIdleUnload(): void {
		clearTimeout(this.idleTimer)
		this.idleTimer = undefined
	}

	private idleUnload(): void {
		if (this.active || !isExploreIdleUnloadOn(this.deps.settings())) return
		unloadIdleHostTabs(this.tabs, this.idleUnloadRule, this.lastPageScope)
	}

	private contentsGone(tab: ExploreHostTab, view: WebContentsView): void {
		const idle = tab.closing && tab.view === view
		if (idle) tab.closing = false
		if (!this.tabs.includes(tab) || tab.view !== view) return
		this.release(tab, view)
		if (!this.tabs.some(candidate => candidate.view !== null)) {
			this.cancelIdleUnload()
			this.unwatch()
		}
		logger.info(idle ? 'explore view unloaded' : 'explore view contents gone')
		if (tab === this.activeTab()) {
			this.emitState()
			if (this.visible && !tab.atHome) void this.setVisible(true)
		}
	}

	// Opens again what a refused proxy setting stopped: the page that was open, or the address that never got to load.
	private resume(tab: ExploreHostTab, view: WebContentsView): Promise<void> {
		const url = tab.resumeUrl ?? (tab.snapshot === null && view.webContents.getURL() === '' ? tab.url : '')
		return url === '' ? this.openStart(tab) : this.loadInTab(tab, url)
	}

	private openStart(tab: ExploreHostTab): Promise<void> {
		return tab.snapshot === null ? this.loadInTab(tab, this.startUrl()) : this.restore(tab, tab.snapshot)
	}

	private restore(tab: ExploreHostTab, snapshot: IdleUnloadSnapshot): Promise<void> {
		const view = tab.view
		if (!view) return Promise.resolve()
		const built = buildIdleUnloadSnapshot(snapshot.entries, snapshot.index, this.lastPageScope)
		if (built.kind === 'keep') {
			tab.snapshot = null
			return this.loadInTab(tab, this.startUrl())
		}
		const seq = ++tab.navigationSeq
		return this.whenProxyReady(tab, view, wc => {
			if (tab.navigationSeq !== seq) return
			tab.snapshot = null
			wc.navigationHistory.restore(built.snapshot).catch(() => undefined)
		})
	}

	private startUrl(): string {
		return startPage(this.deps.settings().exploreLastUrl, this.lastPageScope, this.homeUrl)
	}

	private isEnabled(): boolean {
		return this.deps.settings().exploreEnabled !== false
	}

	private adBlockStatus(): ExploreAdBlockStatus {
		if (this.tabs.some(tab => tab.view !== null)) return this.deps.adBlock.getStatus()
		return isExploreAdBlockOn(this.deps.settings()) ? 'starting' : 'off'
	}

	private startAdBlock(tab: ExploreHostTab, view: WebContentsView): Promise<void> {
		return raceWithTimeout(this.syncAdBlock(tab, view), AD_BLOCK_START_WAIT_MS)
	}

	private async syncAdBlock(tab: ExploreHostTab, view: WebContentsView): Promise<void> {
		const changed = await this.deps.adBlock.apply(isExploreAdBlockOn(this.deps.settings()))
		if (!changed || tab.view !== view || tab.proxyRefused || view.webContents.getURL() === '') return
		await this.whenProxyReady(tab, view, wc => wc.reload())
	}

	private createViewForTab(tab: ExploreHostTab): WebContentsView {
		const ses = this.deps.session.getSession()
		const view = new WebContentsView({webPreferences: exploreViewWebPreferences({session: ses, isPackaged: this.deps.isPackaged})})
		tab.view = view
		this.pointerInView = false
		this.applyViewBackground(view)
		wireTabViewEvents(tab, view, {
			isCurrentTabView: (candidate, candidateView) => this.tabs.includes(candidate) && candidate.view === candidateView,
			isActiveTab: candidate => candidate === this.activeTab(),
			isOnSite: url => this.isOnSite(url),
			getSettings: () => this.deps.settings(),
			onPointerLeft: () => {
				this.pointerInView = false
			},
			onPointerActiveCheck: () => this.pointerInView,
			onPointerEntered: () => {
				this.pointerInView = true
				this.deps.pointerEntered()
			},
			onUserActivation: () => {
				this.lastActivationAt = performance.now()
			},
			onLinkMenu: linkURL => this.deps.linkMenu(linkURL),
			onWindowOpen: (candidate, url) => this.routeWindowOpen(candidate, url),
			onPageError: (candidate, error) => this.setPageError(candidate, error),
			onRecordLastPage: (candidate, url) => {
				if (candidate === this.activeTab()) this.lastPage.record(url)
			},
			onResetBlockedCount: () => this.deps.adBlock.resetBlockedCount(),
			onRefreshSignedIn: verify => this.refreshSignedIn({verify}),
			onEmitTabs: () => this.emitTabs(),
			onEmitStateIfActive: candidate => {
				if (candidate === this.activeTab()) this.emitState()
			},
			onTabClosingBeforeUnloadRejected: () => logger.info('explore view kept while away', {reason: 'beforeunload'}),
			onContentsDestroyed: (candidate, candidateView) => this.contentsGone(candidate, candidateView)
		})
		this.syncAudio(tab)
		view.webContents.setZoomFactor(exploreZoomOf(this.deps.settings()))
		if (!this.cookiesWatched) {
			this.watchCookies(ses)
			this.cookiesWatched = true
		}
		this.syncAttachedView()
		logger.info('explore view created')
		this.refreshSignedIn()
		if (tab === this.activeTab()) this.emitState()
		return view
	}

	private routeWindowOpen(tab: ExploreHostTab, url: string): void {
		const decision = decideNavigation(url)
		if (decision.kind !== 'allow') {
			logger.info('explore view blocked a navigation', {host: decision.host || '(none)', via: 'window-open'})
			return
		}
		if (this.hasUserActivation()) {
			void this.loadInTab(tab, url)
			return
		}
		logBlockedPopup(url)
	}

	private hasUserActivation(): boolean {
		return performance.now() - this.lastActivationAt <= USER_ACTIVATION_MS
	}

	private isOnSite(url: string): boolean {
		try {
			return hostMatches(new URL(url).hostname, this.cookieHosts)
		} catch {
			return false
		}
	}

	private loadInTab(tab: ExploreHostTab, url: string): Promise<void> {
		const view = tab.view
		if (!view) return Promise.resolve()
		tab.navigationSeq++
		tab.snapshot = null
		return this.whenProxyReady(tab, view, wc => void wc.loadURL(url).catch(() => undefined))
	}

	private async whenProxyReady(tab: ExploreHostTab, view: WebContentsView, go: (wc: WebContents) => void): Promise<void> {
		let ready = true
		try {
			await waitForSessionProxy(() => this.deps.session.whenReady())
		} catch (err) {
			ready = false
			logger.warn('explore view loads nothing: proxy not ready', {error: err instanceof Error ? err.message : String(err)})
		}
		if (tab.view !== view || !this.tabs.includes(tab)) return
		if (!ready) {
			this.refuseProxy(tab, view)
			return
		}
		tab.error = null
		tab.proxyRefused = false
		tab.resumeUrl = null
		go(view.webContents)
		if (tab === this.activeTab()) this.emitState()
	}

	private setPageError(tab: ExploreHostTab, error: ExploreViewError): void {
		if (tab.proxyRefused) return
		tab.error = error
		if (tab === this.activeTab()) this.emitState()
	}

	private refuseProxy(tab: ExploreHostTab, view: WebContentsView): void {
		const wc = view.webContents
		const url = wc.getURL()
		if (!tab.proxyRefused && url !== '') {
			tab.resumeUrl = url
			blankPage(wc)
		}
		tab.proxyRefused = true
		tab.error = 'proxy'
		if (tab === this.activeTab()) this.emitState()
	}

	private watchCookies(ses: Session): void {
		const onChanged = (_event: unknown, cookie: Cookie): void => {
			if (!hostMatches((cookie.domain ?? '').replace(/^\./, ''), this.cookieHosts)) return
			clearTimeout(this.cookieTimer)
			this.cookieTimer = setTimeout(() => this.refreshSignedIn(), SIGNED_IN_DEBOUNCE_MS)
		}
		ses.cookies.on('changed', onChanged)
		this.detachCookies = () => ses.cookies.off('changed', onChanged)
	}

	private refreshSignedIn(opts: {verify?: boolean} = {}): void {
		const read = ++this.signedInRead
		if (this.verifiedSignedOut) {
			if (opts.verify) this.recheckVerifiedSignOut()
			return
		}
		this.deps.session.hasAuthCookies(SITE_SCOPE).then(
			signedIn => {
				if (read === this.signedInRead && !this.verifiedSignedOut) this.setSignedIn(signedIn)
			},
			(err: unknown) => logger.warn('explore view could not read sign-in state', {error: err instanceof Error ? err.message : String(err)})
		)
	}

	private recheckVerifiedSignOut(): void {
		this.deps.session.verifySignedIn(SITE_SCOPE).then(
			state => {
				if (state !== 'signedIn' || !this.verifiedSignedOut) return
				this.verifiedSignedOut = false
				this.refreshSignedIn()
			},
			() => undefined
		)
	}

	private setSignedIn(signedIn: boolean): void {
		this.signedInRead++
		this.signedIn = signedIn
		this.emitState()
	}

	private emitState(): void {
		if (this.windowClosed) return
		const state = this.getState()
		if (this.lastEmitted && sameState(this.lastEmitted, state)) return
		this.lastEmitted = state
		this.deps.emit({...state})
	}

	private emitTabs(): void {
		if (this.windowClosed) return
		const tabs = this.getTabs()
		if (this.lastEmittedTabs && sameTabsState(this.lastEmittedTabs, tabs)) return
		this.lastEmittedTabs = tabs
		this.deps.emitTabs?.(tabs)
	}
}
