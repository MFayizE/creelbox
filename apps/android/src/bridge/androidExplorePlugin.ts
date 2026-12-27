import {Capacitor, registerPlugin, type PluginListenerHandle} from '@capacitor/core'
import type {AppApi} from '@shared/api.js'
import {ok} from '@shared/result.js'
import type {ExploreLinkAction, ExploreTabsState, ExploreViewState} from '@shared/types.js'

export interface DetectedExploreLink {
	url: string
	title: string
	site: string
}

interface CreelboxExplorePlugin {
	navigate(options: {kind: string; url?: string}): Promise<void>
	tabCommand(options: {kind: string; tabId?: string; url?: string}): Promise<ExploreTabsState>
	setBounds(options: {x: number; y: number; width: number; height: number}): Promise<void>
	setVisible(options: {visible: boolean}): Promise<void>
	setActive(options: {active: boolean}): Promise<void>
	setMuted(options: {muted: boolean}): Promise<void>
	setAdBlock(options: {enabled: boolean}): Promise<{enabled: boolean}>
	scanLinks(): Promise<void>
	signOut(): Promise<void>
	getState(): Promise<ExploreViewState>
	getTabs(): Promise<ExploreTabsState>
	addListener(eventName: 'stateChanged', listenerFunc: (state: ExploreViewState) => void): Promise<PluginListenerHandle>
	addListener(eventName: 'tabsChanged', listenerFunc: (tabs: ExploreTabsState) => void): Promise<PluginListenerHandle>
	addListener(eventName: 'linkAction', listenerFunc: (action: ExploreLinkAction) => void): Promise<PluginListenerHandle>
	addListener(eventName: 'detectedLinks', listenerFunc: (payload: unknown) => void): Promise<PluginListenerHandle>
}

/** The links found on each tab's page, by tab id. */
export type DetectedLinksByTab = Readonly<Record<string, readonly DetectedExploreLink[]>>

function isDetectedLink(value: unknown): value is DetectedExploreLink {
	return typeof value === 'object' && value !== null && 'url' in value && typeof value.url === 'string' && 'title' in value && typeof value.title === 'string' && 'site' in value && typeof value.site === 'string'
}

/** Takes in a `detectedLinks` event, which also comes empty when a tab leaves its page. */
export function withDetectedLinks(found: DetectedLinksByTab, event: unknown): DetectedLinksByTab {
	if (typeof event !== 'object' || event === null || !('tabId' in event) || typeof event.tabId !== 'string' || !('items' in event) || !Array.isArray(event.items)) return found
	return {...found, [event.tabId]: event.items.filter(isDetectedLink)}
}

export const CreelboxExplore = registerPlugin<CreelboxExplorePlugin>('CreelboxExplore')

export function isNativeAndroidExploreAvailable(): boolean {
	return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('CreelboxExplore')
}

export function createNativeExploreApi(): AppApi['explore'] {
	const stateListeners = new Set<(state: ExploreViewState) => void>()
	const tabsListeners = new Set<(tabs: ExploreTabsState) => void>()
	const linkActionListeners = new Set<(action: ExploreLinkAction) => void>()

	void CreelboxExplore.addListener('stateChanged', state => {
		for (const listener of stateListeners) listener(state)
	})
	void CreelboxExplore.addListener('tabsChanged', tabs => {
		for (const listener of tabsListeners) listener(tabs)
	})
	void CreelboxExplore.addListener('linkAction', action => {
		for (const listener of linkActionListeners) listener(action)
	})

	return {
		navigate: async command => {
			if (command.kind === 'address') {
				await CreelboxExplore.navigate({kind: 'address', url: command.url})
			} else {
				await CreelboxExplore.navigate({kind: command.kind})
			}
			return ok(undefined)
		},
		tabCommand: async command => {
			let res: ExploreTabsState
			if (command.kind === 'open') {
				res = await CreelboxExplore.tabCommand({kind: 'open', url: command.url})
			} else if (command.kind === 'select' || command.kind === 'close') {
				res = await CreelboxExplore.tabCommand({kind: command.kind, tabId: command.tabId})
			} else {
				res = await CreelboxExplore.tabCommand({kind: command.kind})
			}
			return ok(res)
		},
		setBounds: async rect => {
			await CreelboxExplore.setBounds({x: Math.round(rect.x), y: Math.round(rect.y), width: Math.round(rect.width), height: Math.round(rect.height)})
			return ok(undefined)
		},
		setVisible: async visible => {
			await CreelboxExplore.setVisible({visible})
			return ok(undefined)
		},
		setActive: async active => {
			await CreelboxExplore.setActive({active})
			return ok(undefined)
		},
		setMuted: async muted => {
			await CreelboxExplore.setMuted({muted})
			return ok(undefined)
		},
		signOut: async () => {
			await CreelboxExplore.signOut()
			return ok(undefined)
		},
		getState: async () => ok(await CreelboxExplore.getState()),
		getTabs: async () => ok(await CreelboxExplore.getTabs()),
		capture: () => Promise.resolve(ok(null)),
		onStateChanged: listener => {
			stateListeners.add(listener)
			return () => {
				stateListeners.delete(listener)
			}
		},
		onTabsChanged: listener => {
			tabsListeners.add(listener)
			return () => {
				tabsListeners.delete(listener)
			}
		},
		onPointerInView: () => () => undefined,
		onLinkAction: listener => {
			linkActionListeners.add(listener)
			return () => {
				linkActionListeners.delete(listener)
			}
		}
	}
}
