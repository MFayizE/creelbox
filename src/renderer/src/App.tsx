import {lazy, Suspense, useEffect, useState, type ComponentType, type ReactNode} from 'react'
import {useShallow} from 'zustand/react/shallow'
import {type UiTheme} from '@shared/schemas.js'
import {ensureCleanUrlReady} from '@shared/cleanUrl.js'
import {useAppStore} from './store/useAppStore.js'
import {subscribeMenuActions} from './lib/menuAction.js'
import {TitleBar} from './components/layout/TitleBar.js'
import {AppShell} from './components/layout/AppShell.js'
import {isFeedbackConfigured} from './components/system/feedbackForms.js'
import {resolveFeedbackNudgeDelay} from './components/layout/feedbackNudgeDelay.js'
import {WizardPanel} from './components/layout/WizardPanel.js'
import {ConnectedWarmupSplash} from './components/system/WarmupSplash.js'
import {UpdateBanner} from './components/system/UpdateBanner.js'
import {Toaster} from './components/ui/sonner.js'
import {useToastSink} from './lib/toastSink.js'
import {useUpdateChannel} from './components/system/useUpdateChannel.js'
import {useLazyWhatsNewDialog} from './components/system/useLazyWhatsNewDialog.js'
import {TooltipProvider} from './components/ui/tooltip.js'

const AboutDialog = lazy(() => import('./components/system/AboutDialog.js').then(module => ({default: module.AboutDialog})))
const FeedbackDialog = lazy(() => import('./components/system/FeedbackDialog.js').then(module => ({default: module.FeedbackDialog})))
const WhatsNewDialog = lazy(() => import('./components/system/WhatsNewDialog.js').then(module => ({default: module.WhatsNewDialog})))

const SHOW_SCENARIO_GALLERY = import.meta.env.MODE === 'browser-mock'
const ShareDialog = lazy(() => import('./components/system/ShareDialog.js').then(module => ({default: module.ShareDialog})))
// Dev-only screens: gating the dynamic import itself lets Vite drop their chunks
// from production builds instead of shipping them unreachable.
const ScenarioGallery = SHOW_SCENARIO_GALLERY ? lazy(() => import('./dev/ScenarioGallery.js').then(module => ({default: module.ScenarioGallery}))) : null
const UiKit = import.meta.env.MODE === 'browser-mock' ? lazy(() => import('./dev/UiKit.js').then(module => ({default: module.UiKit}))) : null

// Design-system sheet (browser-mock only): every primitive in every variant. Reach it via `?kit`.
function isUiKitStage(): boolean {
	return import.meta.env.MODE === 'browser-mock' && new URLSearchParams(window.location.search).has('kit')
}

function exitUiKitStage(): void {
	const url = new URL(window.location.href)
	url.searchParams.delete('kit')
	window.location.assign(`${url.pathname}${url.search}${url.hash}`)
}

type ColorScheme = 'light' | 'dark'

function resolveColorScheme(uiTheme: UiTheme, systemPrefersDark: boolean): ColorScheme {
	return uiTheme === 'dark' || (uiTheme === 'system' && systemPrefersDark) ? 'dark' : 'light'
}

function shouldRenderStartupSplash(): boolean {
	if (import.meta.env.MODE !== 'browser-mock') return true
	return window.__creelboxBrowserMockShowStartupSplash === true
}

// Applies the resolved light/dark class to <html> and follows the OS while the theme is 'system'.
function useDocumentColorScheme(uiTheme: UiTheme): ColorScheme {
	const [colorScheme, setColorScheme] = useState<ColorScheme>(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'))

	useEffect(() => {
		const html = document.documentElement
		const mq = window.matchMedia('(prefers-color-scheme: dark)')

		function apply(): void {
			const resolved = resolveColorScheme(uiTheme, mq.matches)
			html.classList.toggle('dark', resolved === 'dark')
			html.classList.toggle('light', resolved === 'light')
			setColorScheme(resolved)
		}

		apply()
		if (uiTheme === 'system') {
			mq.addEventListener('change', apply)
			return () => mq.removeEventListener('change', apply)
		}
	}, [uiTheme])

	return colorScheme
}

// The native application menu (macOS) asks for the same things the footer does.
// The feedback nudge appears once after a delay and hides itself again. The
// timer belongs here rather than in the shell: it starts when the app does,
// not when the shell mounts behind the splash.
function useFeedbackNudge(): boolean {
	const [showNudge, setShowNudge] = useState(false)
	useEffect(() => {
		const delay = resolveFeedbackNudgeDelay(window.__NUDGE_DELAY_MS)
		const timeout = setTimeout(() => setShowNudge(true), delay)
		return () => clearTimeout(timeout)
	}, [])
	useEffect(() => {
		if (!showNudge) return undefined
		const timeout = setTimeout(() => setShowNudge(false), 8_000)
		return () => clearTimeout(timeout)
	}, [showNudge])
	return showNudge
}

function useNativeMenuActions(setFeedbackDialogOpen: (open: boolean) => void): void {
	const {setAboutDialogOpen, openShareDialog, setUiTheme, setLanguage, openLogs, saveDiagnostics, setLimitRate, openSettings} = useAppStore(
		useShallow(state => ({setAboutDialogOpen: state.setAboutDialogOpen, openShareDialog: state.openShareDialog, setUiTheme: state.setUiTheme, setLanguage: state.setLanguage, openLogs: state.openLogs, saveDiagnostics: state.saveDiagnostics, setLimitRate: state.setLimitRate, openSettings: state.openSettings}))
	)

	useEffect(
		() =>
			subscribeMenuActions(action => {
				switch (action.kind) {
					case 'about':
						setAboutDialogOpen(true)
						break
					case 'share':
						openShareDialog()
						break
					case 'feedback':
						setFeedbackDialogOpen(true)
						break
					case 'settings':
						openSettings()
						break
					case 'logs':
						void openLogs()
						break
					case 'diagnostics':
						void saveDiagnostics()
						break
					case 'speedLimit':
						void setLimitRate(action.limitRate)
						break
					case 'theme':
						setUiTheme(action.theme)
						break
					case 'language':
						setLanguage(action.language)
						break
				}
			}),
		[setAboutDialogOpen, openShareDialog, setUiTheme, setLanguage, openLogs, saveDiagnostics, setLimitRate, openSettings, setFeedbackDialogOpen]
	)
}

function UiKitStage({kit: Kit}: {kit: ComponentType<{onExit: () => void}>}): ReactNode {
	return (
		<TooltipProvider>
			<div className="relative h-screen w-screen overflow-hidden">
				<Suspense fallback={null}>
					<Kit onExit={exitUiKitStage} />
				</Suspense>
			</div>
		</TooltipProvider>
	)
}

export function App(): ReactNode {
	const {initialize, splashDismissed, uiZoom, uiTheme, shareDialogOpen, aboutDialogOpen, feedbackDialogOpen, setFeedbackDialogOpen, language} = useAppStore(
		useShallow(state => ({
			initialize: state.initialize,
			splashDismissed: state.splashDismissed,
			uiZoom: state.uiZoom,
			uiTheme: state.uiTheme,
			shareDialogOpen: state.shareDialogOpen,
			aboutDialogOpen: state.aboutDialogOpen,
			feedbackDialogOpen: state.feedbackDialogOpen,
			setFeedbackDialogOpen: state.setFeedbackDialogOpen,
			language: state.language
		}))
	)
	const update = useUpdateChannel()
	// Routes notify.ts to the toast surface for as long as the app is mounted.
	useToastSink()
	const showStartupSplash = shouldRenderStartupSplash()
	const startupReady = !showStartupSplash || splashDismissed
	const whatsNew = useLazyWhatsNewDialog({startupReady})
	useEffect(() => {
		void initialize()
		const timer = setTimeout(() => void ensureCleanUrlReady(), 1200)
		return () => clearTimeout(timer)
	}, [initialize])

	const colorScheme = useDocumentColorScheme(uiTheme)
	useNativeMenuActions(setFeedbackDialogOpen)
	// Apply interface size on the document root so portaled dialogs, menus,
	// tooltips, and toasts scale alongside the main workspace (M-112).
	useEffect(() => {
		document.documentElement.style.zoom = uiZoom === 1 ? '' : String(uiZoom)
		return () => {
			document.documentElement.style.zoom = ''
		}
	}, [uiZoom])
	// Gated exactly as the footer's feedback button was: with no form to send to,
	// there is nothing for the nudge to ask.
	const nudgeReady = useFeedbackNudge()
	const showNudge = nudgeReady && isFeedbackConfigured(language)

	if (UiKit && isUiKitStage()) return <UiKitStage kit={UiKit} />

	const zoomedRootStyle = uiZoom === 1 ? undefined : {width: `${100 / uiZoom}vw`, height: `${100 / uiZoom}vh`}

	return (
		<TooltipProvider>
			<div className="relative flex flex-col h-screen w-screen overflow-hidden" style={zoomedRootStyle} data-testid="app-root">
				<TitleBar />

				{update.info && <UpdateBanner info={update.info} installing={update.installing} installError={update.error} progress={update.progress} onInstall={update.install} onDownload={update.download} onDismiss={update.dismiss} />}

				<div className="flex min-h-0 flex-1 flex-col overflow-hidden" data-testid="app-content" inert={!startupReady || undefined}>
					<div className="flex min-h-0 flex-1 flex-col overflow-hidden" data-testid="ui-zoom">
						<AppShell showNudge={showNudge}>
							<WizardPanel />
						</AppShell>
					</div>
				</div>

				{showStartupSplash && <ConnectedWarmupSplash />}
				{aboutDialogOpen ? (
					<Suspense fallback={null}>
						<AboutDialog />
					</Suspense>
				) : null}
				{shareDialogOpen ? (
					<Suspense fallback={null}>
						<ShareDialog />
					</Suspense>
				) : null}
				{feedbackDialogOpen ? (
					<Suspense fallback={null}>
						<FeedbackDialog open={feedbackDialogOpen} onOpenChange={setFeedbackDialogOpen} />
					</Suspense>
				) : null}
				{whatsNew.open ? (
					<Suspense fallback={null}>
						<WhatsNewDialog open={whatsNew.open} digest={whatsNew.digest} onClose={whatsNew.close} onOpenFullNotes={whatsNew.openFullNotes} />
					</Suspense>
				) : null}
				{ScenarioGallery ? (
					<Suspense fallback={null}>
						<ScenarioGallery />
					</Suspense>
				) : null}
				<Toaster theme={colorScheme} />
			</div>
		</TooltipProvider>
	)
}
