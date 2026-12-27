import {useCallback, useEffect, useMemo, useRef, useState, type ReactNode} from 'react'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {ProbeResult, QueueItem} from '@shared/types.js'
import {CreelboxExplore} from './bridge/androidExplorePlugin.js'
import {applyTextCap} from './ui/textScale.js'
import {isOnboarded, ONBOARDED_KEY, storeText} from './ui/androidStorage.js'
import {BottomNav, type AndroidTab} from './ui/BottomNav.js'
import {BottomSheet} from './ui/BottomSheet.js'
import {BulkActionsSheet} from './ui/BulkActionsSheet.js'
import {ConfirmDialog, type ConfirmRequest} from './ui/ConfirmDialog.js'
import {DetectedLinksSheet} from './ui/DetectedLinksSheet.js'
import {DownloadsScreen} from './ui/DownloadsScreen.js'
import {ErrorNotice, type RenderError} from './ui/ErrorNotice.js'
import {ExploreScreen} from './ui/ExploreScreen.js'
import {ExploreTabsSheet} from './ui/ExploreTabsSheet.js'
import {InteractiveSheet} from './ui/InteractiveSheet.js'
import {Onboarding} from './ui/Onboarding.js'
import {ProfileEditorSheet} from './ui/ProfileEditorSheet.js'
import {ProfilePickerSheet} from './ui/ProfilePickerSheet.js'
import {ProfilesScreen} from './ui/ProfilesScreen.js'
import {PullScreen} from './ui/PullScreen.js'
import {QueueDetailSheet} from './ui/QueueDetailSheet.js'
import {SettingsScreen, type SettingsSection} from './ui/SettingsScreen.js'
import {SharedLinkSheet} from './ui/SharedLinkSheet.js'
import {Splash} from './ui/Splash.js'
import {Toast} from './ui/Toast.js'
import {TopBar} from './ui/TopBar.js'
import {useBackSteps, type Layer} from './ui/useBackSteps.js'
import {useClipboardFill} from './ui/useClipboardFill.js'
import {useDownloadActions} from './ui/useDownloadActions.js'
import {useEngineStart} from './ui/useEngineStart.js'
import {useExploreState} from './ui/useExploreState.js'
import {useIsOffline} from './ui/useIsOffline.js'
import {useProfiles} from './ui/useProfiles.js'
import {usePull} from './ui/usePull.js'
import {useQueueRows} from './ui/useQueueRows.js'
import {useSharedLinks} from './ui/useSharedLinks.js'
import {useStoredSettings} from './ui/useStoredSettings.js'
import {useTheme} from './ui/useTheme.js'
import {useToast} from './ui/useToast.js'

const NEEDS_ATTENTION: ReadonlySet<QueueItem['status']> = new Set([QUEUE_STATUS.running, QUEUE_STATUS.probing, QUEUE_STATUS.needsChoice, QUEUE_STATUS.error])

export function AndroidApp(): ReactNode {
	const [tab, setTab] = useState<AndroidTab>('pull')
	const goToPull = useCallback(() => setTab('pull'), [])
	const goToDownloads = useCallback(() => setTab('downloads'), [])
	const [searchOpen, setSearchOpen] = useState(false)
	const [showOnboarding, setShowOnboarding] = useState(() => !isOnboarded())

	// What lies over the screens
	const [settings, setSettings] = useState<{section: SettingsSection} | null>(null)
	const openSettings = useCallback((section: SettingsSection = null) => setSettings({section}), [])
	const [profilePickerOpen, setProfilePickerOpen] = useState(false)
	const [exploreTabsOpen, setExploreTabsOpen] = useState(false)
	const [sniffSheetOpen, setSniffSheetOpen] = useState(false)
	const [bulkMenuOpen, setBulkMenuOpen] = useState(false)
	const openBulkMenu = useCallback(() => setBulkMenuOpen(true), [])
	const [selectedItemId, setSelectedItemId] = useState<string | null>(null)
	const openQueueItem = useCallback((item: QueueItem) => setSelectedItemId(item.id), [])
	const closeQueueItem = useCallback(() => setSelectedItemId(null), [])
	/** `probe`: what the link was already read to be. */
	const [interactive, setInteractive] = useState<{url: string; probe: ProbeResult | null} | null>(null)
	const openInteractive = useCallback((url: string, probe: ProbeResult | null = null) => setInteractive({url, probe}), [])
	const closeInteractive = useCallback(() => setInteractive(null), [])
	const [confirmDialog, setConfirmDialog] = useState<ConfirmRequest | null>(null)

	const {toast, showToast, showWarning, hideToast, dismissWarning} = useToast()
	const {themeMode, resolvedTheme, changeTheme} = useTheme()
	useEffect(applyTextCap, [])
	const isOffline = useIsOffline()
	const {splashPhase, ytDlpVersion} = useEngineStart({showToast, showWarning})
	const stored = useStoredSettings({showToast, showWarning, askFirst: setConfirmDialog})
	const {prefs, saveFolderLabel, cookiesFilePath} = stored
	const profileList = useProfiles({showToast, askFirst: setConfirmDialog})
	const {profiles, activeProfile, pinnedIds, quickProfiles} = profileList

	const queueItems = useQueueRows({showWarning})
	const selectedItem = useMemo(() => queueItems.find(item => item.id === selectedItemId) ?? null, [queueItems, selectedItemId])
	const downloadActions = useDownloadActions({items: queueItems, showToast, showWarning, askFirst: setConfirmDialog})

	const [urlText, setUrlText] = useState('')
	const urlTextRef = useRef(urlText)
	urlTextRef.current = urlText
	const shared = useSharedLinks(goToPull)
	const {pull, readingPlaylist, stopReading, failure, closeFailure} = usePull({profile: activeProfile, saveFolderLabel, urlTextRef, setUrlText, showToast, showWarning, hideToast, askAboutLink: shared.ask, goToDownloads})
	// Not over something the user is still busy with.
	const sharedUrl = interactive === null && failure === null && !readingPlaylist ? (shared.links[0] ?? null) : null
	// The welcome page comes first: nobody has asked for a link yet.
	useClipboardFill({enabled: !showOnboarding, urlTextRef, setUrlText, showToast})

	const pullFromExplore = useCallback((url: string, title?: string) => void pull([url], {title, switchToDownloads: false}), [pull])
	const explore = useExploreState({showToast, onPull: pullFromExplore, onInteractive: openInteractive})

	const layers: readonly Layer[] = [
		{open: confirmDialog !== null, close: () => setConfirmDialog(null)},
		{open: failure !== null, close: closeFailure},
		{open: sharedUrl !== null, close: shared.answer},
		{open: profileList.draft !== null, close: profileList.closeDraft},
		{open: interactive !== null, close: closeInteractive, hasPages: true},
		{open: selectedItem !== null, close: closeQueueItem},
		{open: bulkMenuOpen, close: () => setBulkMenuOpen(false)},
		{open: sniffSheetOpen, close: () => setSniffSheetOpen(false)},
		{open: profilePickerOpen, close: () => setProfilePickerOpen(false)},
		{open: exploreTabsOpen, close: () => setExploreTabsOpen(false)},
		{open: settings !== null, close: () => setSettings(null), hasPages: true}
	]
	const anyOverlayOpen = showOnboarding || layers.some(layer => layer.open)
	useBackSteps({
		layers,
		pageBack: () => {
			if (tab !== 'explore' || !explore.view.canGoBack) return false
			void window.appApi.explore.navigate({kind: 'back'})
			return true
		},
		leaveTab: () => {
			if (tab === 'pull') return false
			setTab('pull')
			return true
		}
	})

	const renderError: RenderError = (error, url, close, options = {}) => (
		<ErrorNotice
			error={error}
			url={url}
			means={{explore: prefs.showExplore, cookiesFile: cookiesFilePath !== null}}
			{...options}
			onSignIn={address => {
				close()
				setTab('explore')
				void window.appApi.explore.tabCommand({kind: 'open', url: address})
			}}
			onCookies={() => {
				close()
				openSettings('cookies')
			}}
		/>
	)
	const toastNode = toast ? <Toast toast={toast} inExplore={tab === 'explore'} onHide={hideToast} onDismiss={dismissWarning} /> : null

	return (
		<div className="cb-shell" data-testid="android-prototype-shell">
			<div className="cb-main" inert={anyOverlayOpen || undefined}>
				{tab !== 'explore' ? <TopBar tab={tab} dark={resolvedTheme === 'dark'} searchOpen={searchOpen} onToggleSearch={() => setSearchOpen(v => !v)} onNewProfile={profileList.openNew} onToggleTheme={() => changeTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} onOpenSettings={() => openSettings()} /> : null}

				<main className={`cb-body${tab === 'explore' ? ' locked' : ''}`}>
					{tab === 'pull' ? (
						<PullScreen
							urlText={urlText}
							onUrlTextChange={setUrlText}
							activeProfile={activeProfile}
							quickProfiles={quickProfiles}
							saveFolderLabel={saveFolderLabel}
							activeJob={queueItems.find(item => item.status === QUEUE_STATUS.running) ?? null}
							isOffline={isOffline}
							readingPlaylist={readingPlaylist}
							onStopReading={stopReading}
							onSelectProfile={profileList.select}
							onOpenProfilePicker={() => setProfilePickerOpen(true)}
							onManageProfiles={() => setTab('profiles')}
							onQuickPull={urls => void pull(urls)}
							onInteractive={openInteractive}
							onOpenQueueItem={openQueueItem}
						/>
					) : null}

					{tab === 'explore' ? (
						<ExploreScreen
							overlayOpen={anyOverlayOpen}
							// In there, so that the page gets smaller and does not lie over it.
							toast={toastNode}
							viewState={explore.view}
							tabsState={explore.tabs}
							detectedLinks={explore.detectedLinks}
							hasCookies={cookiesFilePath !== null}
							searchEngine={prefs.searchEngine}
							onQuickPullUrl={pullFromExplore}
							onOpenSniffSheet={() => {
								setSniffSheetOpen(true)
								// Scrolling may have brought more since the page was read.
								void CreelboxExplore.scanLinks()
							}}
							onOpenTabsSheet={() => setExploreTabsOpen(true)}
							onToggleAdBlock={explore.setAdBlock}
							onOpenCookiesSettings={() => openSettings('cookies')}
							onOpenSettings={() => openSettings()}
						/>
					) : null}

					{tab === 'downloads' ? (
						<DownloadsScreen items={queueItems} searchOpen={searchOpen} isOffline={isOffline} onSelectItem={openQueueItem} onPause={downloadActions.pause} onResume={downloadActions.resume} onRetry={downloadActions.retry} onBulk={downloadActions.bulk} onOpenBulk={openBulkMenu} onGoToPull={goToPull} />
					) : null}

					{tab === 'profiles' ? <ProfilesScreen profiles={profiles} activeProfileId={activeProfile.id} pinnedIds={pinnedIds} onActivate={profileList.select} onTogglePin={profileList.togglePin} onEdit={profileList.openEdit} onToggleHidden={profileList.toggleHidden} /> : null}
				</main>
			</div>

			<BottomNav
				current={settings ? null : tab}
				showExplore={prefs.showExplore}
				downloadsBadge={queueItems.filter(item => NEEDS_ATTENTION.has(item.status)).length}
				inert={anyOverlayOpen}
				onSelect={next => {
					setSettings(null)
					setTab(next)
				}}
			/>

			<Splash phase={splashPhase} />

			{showOnboarding ? (
				<Onboarding
					dark={resolvedTheme === 'dark'}
					saveFolderLabel={saveFolderLabel}
					onChooseSaveFolder={stored.chooseSaveFolder}
					onDone={() => {
						storeText(ONBOARDED_KEY, 'true')
						setShowOnboarding(false)
					}}
				/>
			) : null}

			{settings ? (
				<SettingsScreen
					initialSection={settings.section}
					themeMode={themeMode}
					onThemeModeChange={changeTheme}
					prefs={prefs}
					onUpdatePrefs={patch => {
						stored.updatePrefs(patch)
						if (patch.showExplore === false && tab === 'explore') setTab('pull')
					}}
					saveFolderLabel={saveFolderLabel}
					onChooseSaveFolder={stored.chooseSaveFolder}
					cookiesFilePath={cookiesFilePath}
					onChooseCookieFile={stored.chooseCookieFile}
					onClearCookieFile={stored.clearCookieFile}
					ytDlpVersion={ytDlpVersion}
					onOpenFolder={downloadActions.open}
					askFirst={setConfirmDialog}
					onToast={showToast}
					onClose={() => setSettings(null)}
				/>
			) : null}

			<ProfilePickerSheet open={profilePickerOpen} profiles={profiles} activeProfileId={activeProfile.id} onSelect={profileList.select} onClose={() => setProfilePickerOpen(false)} />
			<ProfileEditorSheet editor={profileList} saveFolderLabel={saveFolderLabel} />
			<DetectedLinksSheet open={sniffSheetOpen} links={explore.detectedLinks} onPull={link => pullFromExplore(link.url, link.title)} onClose={() => setSniffSheetOpen(false)} />
			<ExploreTabsSheet
				open={exploreTabsOpen}
				tabsState={explore.tabs}
				adBlockOn={explore.view.adBlock !== 'off'}
				onClose={() => setExploreTabsOpen(false)}
				onToggleAdBlock={explore.setAdBlock}
				onOpenSettings={() => {
					setExploreTabsOpen(false)
					openSettings()
				}}
			/>
			<SharedLinkSheet url={sharedUrl} waiting={Math.max(0, shared.links.length - 1)} activeProfile={activeProfile} quickProfiles={quickProfiles} onSelectProfile={profileList.select} onPull={pull} onInteractive={openInteractive} renderError={renderError} onAnswered={shared.answer} />

			<BottomSheet open={failure !== null} title="Playlist not queued" onClose={closeFailure}>
				{failure
					? renderError(failure.error, failure.url, closeFailure, {
							onRetry: () => {
								closeFailure()
								failure.retry()
							}
						})
					: null}
			</BottomSheet>

			<InteractiveSheet
				url={interactive?.url ?? null}
				initialProbe={interactive?.probe}
				saveFolderLabel={saveFolderLabel}
				defaultOpt={activeProfile.opt}
				defaultTier={activeProfile.tier === 'audio' ? '1080' : activeProfile.tier}
				defaultAudioOnly={activeProfile.tier === 'audio'}
				renderError={(error, onRetry) => renderError(error, interactive?.url ?? null, closeInteractive, {title: 'Could not inspect link', onRetry})}
				onClose={closeInteractive}
				onQueue={({url, ...choice}) => {
					closeInteractive()
					void pull([url], {...choice, singleVideoOnly: !choice.entries || choice.entries.length <= 1})
				}}
			/>
			<BulkActionsSheet open={bulkMenuOpen} items={queueItems} onBulk={downloadActions.bulk} onClose={() => setBulkMenuOpen(false)} />
			<QueueDetailSheet item={selectedItem} actions={downloadActions} renderError={renderError} showToast={showToast} askFirst={setConfirmDialog} onClose={closeQueueItem} />

			{confirmDialog ? <ConfirmDialog request={confirmDialog} onClose={() => setConfirmDialog(null)} /> : null}

			{tab !== 'explore' ? toastNode : null}
		</div>
	)
}
