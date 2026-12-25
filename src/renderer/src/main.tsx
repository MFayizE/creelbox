import 'electron-log/renderer.js'
import React, {Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {App} from './App.js'
import {ErrorBoundary} from './components/shared/ErrorBoundary.js'
import {initI18n, isRtl} from '@shared/i18n/index.js'
import {ensureAppBridge, renderBridgeFailure} from './bootstrapBridge.js'
import {loadKhmerFontIfNeeded} from './khmerFont.js'
import {readStaticBootSplashPreviewTheme, shouldHoldStaticBootSplash} from './bootstrapPreview.js'
import {systemLanguage} from './systemLanguage.js'
import './styles.css'

async function bootstrap(): Promise<void> {
	const mode = import.meta.env.MODE
	const userAgent = navigator.userAgent

	if (shouldHoldStaticBootSplash({mode, search: window.location.search})) {
		const html = document.documentElement
		html.dataset.bootSplashPreview = 'true'
		const theme = readStaticBootSplashPreviewTheme(window.location.search)
		if (theme !== null) html.dataset.bootSplashTheme = theme
		return
	}

	if (!('appApi' in window) && import.meta.env.MODE === 'browser-mock') {
		const {installBrowserMock} = await import('./browserMock.js')
		installBrowserMock()
	}

	await ensureAppBridge({mode, userAgent, hasAppApi: () => 'appApi' in window, installBrowserMock: () => undefined})

	const lang = systemLanguage()
	// Before createRoot below: the catalogue must be loaded by the first paint.
	await initI18n(lang)
	void loadKhmerFontIfNeeded(lang)
	document.documentElement.lang = lang
	document.documentElement.dir = isRtl(lang) ? 'rtl' : 'ltr'

	const rootElement = document.getElementById('root')
	if (!rootElement) {
		throw new Error('Renderer root element was not found')
	}

	const forcedTheme = document.documentElement.dataset.bootSplashTheme
	const prefersDark = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)').matches : true
	const initialDark = forcedTheme === 'dark' ? true : forcedTheme === 'light' ? false : prefersDark
	document.documentElement.classList.toggle('dark', initialDark)

	createRoot(rootElement).render(
		<React.StrictMode>
			<ErrorBoundary scope="app" onSaveDiagnostics={() => void window.appApi.logs.saveDiagnostics()}>
				<Suspense fallback={null}>
					<App />
				</Suspense>
			</ErrorBoundary>
		</React.StrictMode>
	)
}

void bootstrap().catch((error: unknown) => {
	console.error(error)
	renderBridgeFailure(document.getElementById('root'), error)
})
