import type {ExploreTabCommand, ExploreTabItem, ExploreTabsState, ExploreViewState} from '@shared/types.js'
import {useAppStore} from '../../store/useAppStore.js'

// A page Explore has open. Main owns one WebContentsView per tab so switching
// or closing never leaves stale listeners or audio running.
export interface ExplorePageTab {
	id: string
	title: string
	url: string
	// Opened on the shelf rather than on a page, and still there.
	atHome: boolean
	muted?: boolean
}

export function resolveExploreTabsState(exploreTabs: ExploreTabsState | null, view: ExploreViewState | null): ExploreTabsState {
	if (exploreTabs && exploreTabs.tabs.length > 0) return exploreTabs
	const fallback: ExploreTabItem = {id: 'tab-1', title: view?.title ?? '', url: view?.url ?? '', atHome: false, muted: false}
	return {tabs: [fallback], activeTabId: fallback.id}
}

export async function sendExploreTabCommand(command: ExploreTabCommand): Promise<void> {
	if (command.kind !== 'home') useAppStore.getState().clearExploreSniff()
	const result = await window.appApi.explore.tabCommand?.(command)
	if (result?.ok) useAppStore.setState({exploreTabs: result.data})
}
