import {Capacitor, type PluginListenerHandle} from '@capacitor/core'
import {App as CapApp} from '@capacitor/app'
import {Haptics, ImpactStyle} from '@capacitor/haptics'
import {Keyboard} from '@capacitor/keyboard'
import {Network} from '@capacitor/network'
import {StatusBar, Style} from '@capacitor/status-bar'
import {attachNativeInsetsBridge, type SharedIntentPayload} from './insetsPlugin.js'

export interface AndroidRuntimeCallbacks {
	onBackAction: () => boolean
	onIncomingUrl: (payload: SharedIntentPayload) => void
	onNetworkChange?: (status: {connected: boolean; connectionType: string}) => void
}

export async function triggerLightHaptic(): Promise<void> {
	if (!Capacitor.isNativePlatform()) return
	try {
		await Haptics.impact({style: ImpactStyle.Light})
	} catch {
		// Haptics unavailable or disabled by Android system setting
	}
}

async function syncStatusBarTheme(): Promise<void> {
	if (!Capacitor.isNativePlatform()) return
	const isDark = document.documentElement.classList.contains('dark')
	try {
		await StatusBar.setOverlaysWebView({overlay: true})
		await StatusBar.setStyle({style: isDark ? Style.Dark : Style.Light})
		await StatusBar.setBackgroundColor({color: isDark ? '#071b18' : '#f6faf7'})
	} catch {
		// Ignore on environments where StatusBar plugin is unavailable
	}
}

export async function startCapacitorRuntime(callbacks: AndroidRuntimeCallbacks): Promise<() => Promise<void>> {
	const handles: PluginListenerHandle[] = []
	const root = document.documentElement

	const cleanupInsets = await attachNativeInsetsBridge(callbacks.onIncomingUrl)

	// Observe <html class="dark"> changes to keep Android status bar icons legible
	const themeObserver = new MutationObserver(() => {
		void syncStatusBarTheme()
	})
	themeObserver.observe(root, {attributes: true, attributeFilter: ['class']})
	void syncStatusBarTheme()

	if (Capacitor.isNativePlatform()) {
		try {
			handles.push(
				await CapApp.addListener('backButton', () => {
					const handled = callbacks.onBackAction()
					if (!handled) {
						void CapApp.minimizeApp()
					}
				})
			)

			handles.push(
				await CapApp.addListener('appUrlOpen', ({url}) => {
					if (url) callbacks.onIncomingUrl({url, source: 'deeplink'})
				})
			)

			handles.push(
				await Keyboard.addListener('keyboardWillShow', info => {
					root.dataset.imeOpen = 'true'
					if (info.keyboardHeight > 0) {
						root.style.setProperty('--inset-ime', `${Math.round(info.keyboardHeight)}px`)
					}
				})
			)
			handles.push(
				await Keyboard.addListener('keyboardWillHide', () => {
					root.dataset.imeOpen = 'false'
					root.style.setProperty('--inset-ime', '0px')
				})
			)

			const initialNetwork = await Network.getStatus()
			root.dataset.networkOffline = initialNetwork.connected ? 'false' : 'true'
			root.dataset.networkType = initialNetwork.connectionType
			callbacks.onNetworkChange?.(initialNetwork)

			handles.push(
				await Network.addListener('networkStatusChange', status => {
					root.dataset.networkOffline = status.connected ? 'false' : 'true'
					root.dataset.networkType = status.connectionType
					callbacks.onNetworkChange?.(status)
				})
			)
		} catch (error) {
			console.warn('[creelbox:android] Capacitor runtime listener failed:', error)
		}
	}

	return async () => {
		themeObserver.disconnect()
		await cleanupInsets()
		await Promise.all(handles.map(handle => handle.remove().catch(() => undefined)))
	}
}
