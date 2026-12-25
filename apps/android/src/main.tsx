import React from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource/inter-tight/400.css'
import '@fontsource/inter-tight/500.css'
import '@fontsource/inter-tight/600.css'
import '@fontsource/inter-tight/700.css'
import '@fontsource/inter-tight/800.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import {ensureAppBridge, renderBridgeFailure} from '@renderer/bootstrapBridge.js'
import './ui/androidPrototype.css'
import {AndroidApp} from './AndroidApp.js'
import {ErrorBoundary} from '@renderer/components/shared/ErrorBoundary.js'
import {dispatchIncomingAndroidUrl, installAndroidBridge} from './bridge/installAndroidBridge.js'
import {startCapacitorRuntime, triggerLightHaptic} from './bridge/capacitorRuntime.js'

function handleAndroidBackButton(): boolean {
	// Dismiss any open bottom sheet or Settings overlay via Escape
	const openOverlay = document.querySelector('[role="dialog"], [role="alertdialog"], .cb-settings-overlay')
	if (openOverlay) {
		document.dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}))
		void triggerLightHaptic()
		return true
	}
	// Allow Capacitor to minimize cleanly from root Pull tab
	return false
}

async function bootstrapAndroid(): Promise<void> {
	await ensureAppBridge({mode: 'android', userAgent: navigator.userAgent, hasAppApi: () => 'appApi' in window && window.appApi !== undefined, installBrowserMock: () => undefined, installCapacitorBridge: installAndroidBridge})

	await startCapacitorRuntime({
		onBackAction: handleAndroidBackButton,
		onIncomingUrl: payload => {
			dispatchIncomingAndroidUrl(payload)
			void triggerLightHaptic()
		}
	})

	document.documentElement.dataset.platform = 'android'

	const rootElement = document.getElementById('root')
	if (!rootElement) {
		throw new Error('Android renderer root element was not found')
	}

	createRoot(rootElement).render(
		<React.StrictMode>
			<ErrorBoundary scope="app">
				<AndroidApp />
			</ErrorBoundary>
		</React.StrictMode>
	)
}

void bootstrapAndroid().catch((error: unknown) => {
	console.error(error)
	renderBridgeFailure(document.getElementById('root'), error)
})
