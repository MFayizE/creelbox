import {useCallback, useEffect, useState} from 'react'
import type {ExploreTabsState, ExploreViewState} from '@shared/types.js'
import {CreelboxExplore, withDetectedLinks, type DetectedExploreLink, type DetectedLinksByTab} from '../bridge/androidExplorePlugin.js'

const NO_LINKS: readonly DetectedExploreLink[] = []

interface ExploreInput {
	showToast: (msg: string) => void
	/** What the menu of a long press on a link asks for. Both must stay the same functions. */
	onPull: (url: string) => void
	onInteractive: (url: string) => void
}

export interface ExploreState {
	view: ExploreViewState
	tabs: ExploreTabsState
	/** The videos of the page that is shown, not of the other tabs. */
	detectedLinks: readonly DetectedExploreLink[]
	setAdBlock: (enabled: boolean) => void
}

/** What the browser of Explore says about itself. */
export function useExploreState({showToast, onPull, onInteractive}: ExploreInput): ExploreState {
	const [view, setView] = useState<ExploreViewState>({url: '', title: '', canGoBack: false, canGoForward: false, loading: false, signedIn: false, error: null, adBlock: 'on', adBlockCount: 0})
	const [tabs, setTabs] = useState<ExploreTabsState>({tabs: [{id: 'tab-1', title: 'New page', url: '', atHome: true, muted: false}], activeTabId: 'tab-1'})
	const [linksByTab, setLinksByTab] = useState<DetectedLinksByTab>({})
	const pageTab = tabs.tabs.find(page => page.id === tabs.activeTabId && !page.atHome)

	useEffect(() => {
		let closed = false
		const {explore} = window.appApi
		void explore.getState().then(res => {
			if (res.ok && !closed) setView(res.data)
		})
		void explore.getTabs().then(res => {
			if (res.ok && !closed) setTabs(res.data)
		})
		const stops = [
			explore.onStateChanged(setView),
			explore.onTabsChanged(setTabs),
			explore.onLinkAction(action => {
				if (action.kind === 'download' || action.kind === 'download-video') onPull(action.url)
				else if (action.kind === 'interactive') onInteractive(action.url)
			})
		]
		const found = CreelboxExplore.addListener('detectedLinks', event => setLinksByTab(links => withDetectedLinks(links, event)))
		return () => {
			closed = true
			for (const stop of stops) stop()
			void found.then(handle => handle.remove()).catch(() => undefined)
		}
	}, [onPull, onInteractive])

	const setAdBlock = useCallback((enabled: boolean) => void CreelboxExplore.setAdBlock({enabled}).then(() => showToast(enabled ? 'Ad blocker on' : 'Ad blocker paused')), [showToast])

	return {view, tabs, detectedLinks: (pageTab && linksByTab[pageTab.id]) ?? NO_LINKS, setAdBlock}
}
