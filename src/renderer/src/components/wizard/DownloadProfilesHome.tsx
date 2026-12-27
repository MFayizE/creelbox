import {useState, type ReactNode} from 'react'
import {Suspense} from 'react'
import {resolveHomeTabComponents} from './homeTabsLazy.js'
import {IncompleteCookiesConfigDialog} from './IncompleteCookiesConfigDialog.js'
import {useAppStore} from '../../store/useAppStore.js'
import {useTranslation} from 'react-i18next'
import {Plus} from 'lucide-react'
import {downloadProfileRefFor, isBuiltinDownloadProfileId} from '@shared/downloadProfiles.js'
import {notify} from '@renderer/lib/notify.js'
import type {DownloadProfile} from '@shared/types.js'
import {cn} from '@renderer/lib/utils.js'
import {useDownloadHomeView, type DownloadHomeView} from '../../store/downloadHomeView.js'
import {Button} from '../ui/button.js'
import {Tabs, TabsContent} from '../ui/tabs.js'
import {UrlStreamDeck} from './UrlStreamDeck.js'
import {QueueTopActions} from '../queue/QueueTopActions.js'
import {QueueTransferPill} from '../queue/QueueTransferPill.js'
import {ExploreTabStrip} from '../explore/ExploreTabStrip.js'
import {ErrorBoundary} from '../shared/ErrorBoundary.js'
import {resolveExploreTabsState, sendExploreTabCommand} from '../explore/exploreTabs.js'
import {isProfilesTab, selectProfilesTab, useProfilesTabRoute, useQueueTabSummary, type ProfilesTab} from './homeTabRoute.js'
import {useCopiedLinkIntake} from './downloadHomeIntake.js'
import {usePinnedProfiles} from './usePinnedProfiles.js'
import {ProfileEditorDialog} from './ProfileEditorDialog.js'
import {useProfileEditor} from './useProfileEditor.js'
import {TopBar} from '../layout/TopBar.js'
import {browserMockScenarioId} from '../../lib/browserMockScenario.js'

// Each destination names the screen in its own words; the shell only draws it.
const HOME_TAB_TITLE = {download: 'wizard.steps.url', explore: 'explore.tabLabel', queue: 'queue.tabLabel', profiles: 'wizard.url.tabs.profiles', settings: 'wizard.url.tabs.settings'} as const satisfies Record<ProfilesTab, string>

// How wide each tab may grow. The URL tab is a short form, so it keeps the
// wizard's reading width; the Downloads table gains a column of text with every
// extra rem; Explore is a browser and takes the whole window.
const TAB_MAX_WIDTH: Record<ProfilesTab, string> = {download: 'max-w-none', explore: 'max-w-none', queue: 'max-w-none', profiles: 'max-w-[92rem]', settings: 'max-w-none'}

// Explore's browser, the Downloads table and Settings fill the remaining
// height; the other tabs size to their content.
const FILLS_HEIGHT: ReadonlySet<ProfilesTab> = new Set<ProfilesTab>(['download', 'explore', 'queue', 'settings'])

export function DownloadProfilesHome(): ReactNode {
	const {t} = useTranslation()
	const view = useDownloadHomeView()
	const {activeProfile, cookiesConfigDialogIssue, dismissCookiesConfigDialog, moveDownloadProfile, openCookiesSettings, profiles, profilesPrefs, removeDownloadProfile, saveDownloadProfile, setActiveDownloadProfile, setDownloadProfileEnabled, setWizardUrl} = view
	const initialBrowserMockScenario = browserMockScenarioId()
	const {activeTab, exploreEnabled, compact} = useProfilesTabRoute()
	const {queueCount} = useQueueTabSummary()
	const exploreNoticeSeen = useAppStore(state => state.settings?.common?.exploreNoticeSeen === true)
	const exploreView = useAppStore(state => state.exploreView)
	const exploreTabs = useAppStore(state => state.exploreTabs)
	const activeExploreTabs = resolveExploreTabsState(exploreTabs, exploreView)
	// A batch is lines in the deck's own field now, so a scenario that used to
	// raise the bulk dialog seeds that field instead.
	const pins = usePinnedProfiles()
	const resetDownloadProfileOrder = useAppStore(state => state.resetDownloadProfileOrder)

	// A copied link the deck is offering, rather than pasting over what is there.
	const [offeredLink, setOfferedLink] = useState<string | null>(null)
	useCopiedLinkIntake({bulkOpen: false, downloadTabActive: activeTab === 'download', setWizardUrl, onOffer: setOfferedLink})
	const editor = useProfileEditor({initiallyOpen: initialBrowserMockScenario === 'profiles-editor', profilesPrefs, removeDownloadProfile})
	const {openEditor} = editor
	const manageProfiles = (): void => selectProfilesTab('profiles')
	const activateProfile = (profile: DownloadProfile): void => {
		void setActiveDownloadProfile(downloadProfileRefFor(profile, profilesPrefs))
	}

	const {ActiveExploreTab, ActiveQueueManagerTab, ActiveProfilesManageTab, ActiveSettingsTab} = resolveHomeTabComponents()

	function handleTabChange(value: unknown): void {
		if (!isProfilesTab(value)) return
		selectProfilesTab(value)
	}

	return (
		<div className="wizard-step flex min-h-0 w-full flex-1 flex-col" data-testid="download-profiles-home">
			<TopBar
				heading={activeTab === 'download' ? t('wizard.url.deck.title') : activeTab === 'profiles' ? t('wizard.url.profile.panelTitle') : t(HOME_TAB_TITLE[activeTab])}
				count={activeTab === 'download' ? t('wizard.url.deck.ready') : activeTab === 'profiles' ? t('wizard.url.profile.visibleBadge', {visible: profiles.filter(profile => profile.enabled).length, pinned: pins.count}) : activeTab === 'queue' ? t('queue.totalCount', {count: queueCount}) : undefined}
				telemetry={activeTab === 'queue' ? <QueueTransferPill /> : undefined}
				tabs={
					activeTab === 'explore' && exploreEnabled && exploreNoticeSeen ? (
						<ExploreTabStrip tabs={activeExploreTabs.tabs} activeId={activeExploreTabs.activeTabId} onSelect={tabId => void sendExploreTabCommand({kind: 'select', tabId})} onClose={tabId => void sendExploreTabCommand({kind: 'close', tabId})} onOpen={() => void sendExploreTabCommand({kind: 'open'})} />
					) : undefined
				}
				actions={
					activeTab === 'queue' ? (
						<QueueTopActions />
					) : activeTab === 'profiles' ? (
						<span className="flex items-center gap-2">
							<Button type="button" variant="outline" size="sm" onClick={() => void resetDownloadProfileOrder()} data-testid="profiles-reset-order">
								{t('wizard.url.profile.resetOrder')}
							</Button>
							<Button type="button" variant="glow" size="sm" onClick={() => editor.openEditor(null)} data-testid="profiles-new-profile">
								<Plus data-icon="inline-start" />
								{t('wizard.url.profile.newProfile')}
							</Button>
						</span>
					) : activeTab === 'download' ? (
						<Button type="button" variant="outline" size="sm" onClick={manageProfiles} className="rounded-full text-deck-micro font-semibold" data-testid="deck-switch-profile">
							{t('wizard.url.deck.switchProfile')}
						</Button>
					) : undefined
				}
			/>

			{/* The scroll is here, not around the whole shell: the rail and the status
			    strip have to stay put while a long screen moves under them. */}
			<div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden" data-testid="wizard-scrollport">
				<Tabs orientation="vertical" value={activeTab} onValueChange={handleTabChange} className="flex min-h-0 w-full flex-1 gap-0">
					<div
						data-testid="home-content"
						className={cn(
							'mx-auto flex min-h-0 w-full min-w-0 flex-col gap-4',
							TAB_MAX_WIDTH[activeTab],
							FILLS_HEIGHT.has(activeTab) && 'flex-1',
							activeTab === 'download' || activeTab === 'queue' || activeTab === 'explore' || activeTab === 'settings' ? 'px-0 pb-0' : cn('px-2.5 sm:px-6', compact ? 'pb-2' : 'pb-2 sm:pb-5')
						)}
					>
						<TabsContent value="download" className="flex min-h-0 flex-1 flex-col">
							<ErrorBoundary scope="tab" key="download" onSaveDiagnostics={() => void window.appApi.logs.saveDiagnostics()}>
								<DownloadTabPanel view={view} onEditProfile={openEditor} onManageProfiles={manageProfiles} offeredLink={offeredLink} onOfferedLink={setOfferedLink} onOpenQueue={() => selectProfilesTab('queue')} />
							</ErrorBoundary>
						</TabsContent>

						{exploreEnabled ? (
							<TabsContent value="explore" className="flex min-h-0 flex-col">
								<ErrorBoundary scope="tab" key="explore" onSaveDiagnostics={() => void window.appApi.logs.saveDiagnostics()}>
									<Suspense fallback={null}>
										<ActiveExploreTab onEditProfile={openEditor} onNewProfile={() => openEditor(null)} onManageProfiles={manageProfiles} />
									</Suspense>
								</ErrorBoundary>
							</TabsContent>
						) : null}

						<TabsContent value="queue" className="flex min-h-0 flex-col">
							<ErrorBoundary scope="tab" key="queue" onSaveDiagnostics={() => void window.appApi.logs.saveDiagnostics()}>
								<Suspense fallback={null}>
									<ActiveQueueManagerTab />
								</Suspense>
							</ErrorBoundary>
						</TabsContent>

						<TabsContent value="profiles">
							<ErrorBoundary scope="tab" key="profiles" onSaveDiagnostics={() => void window.appApi.logs.saveDiagnostics()}>
								<Suspense fallback={null}>
									<ActiveProfilesManageTab
										onReorderPinned={pins.reorder}
										onPreviewUrl={() => selectProfilesTab('download')}
										activeProfile={activeProfile}
										onEdit={openEditor}
										onMove={(id, targetId) => void moveDownloadProfile(id, targetId)}
										onPick={activateProfile}
										onRemove={profile => {
											const wasActive = activeProfile.id === profile.id
											const isCustom = !isBuiltinDownloadProfileId(profile.id)
											void removeDownloadProfile(profile.id).then(ok => {
												if (ok && isCustom) notify.profileDeleted(() => void saveDownloadProfile(profile, wasActive))
											})
										}}
										onToggleEnabled={(id, enabled) => void setDownloadProfileEnabled(id, enabled)}
										onTogglePinned={pins.toggle}
										profiles={profiles}
										profilesPrefs={profilesPrefs}
									/>
								</Suspense>
							</ErrorBoundary>
						</TabsContent>
						<TabsContent value="settings" className="flex min-h-0 flex-col">
							<ErrorBoundary scope="tab" key="settings" onSaveDiagnostics={() => void window.appApi.logs.saveDiagnostics()}>
								<Suspense fallback={null}>
									<ActiveSettingsTab />
								</Suspense>
							</ErrorBoundary>
						</TabsContent>
					</div>
				</Tabs>
			</div>

			<ProfileEditorDialog editor={editor} />
			<IncompleteCookiesConfigDialog issue={cookiesConfigDialogIssue} onDismiss={dismissCookiesConfigDialog} onOpenSettings={openCookiesSettings} />
		</div>
	)
}

interface DownloadTabPanelProps {
	view: DownloadHomeView
	onEditProfile: (profile: DownloadProfile | null) => void
	onManageProfiles: () => void
	offeredLink: string | null
	onOfferedLink: (url: string | null) => void
	onOpenQueue: () => void
}

// The URL tab: paste a link, then download it with the active profile, review
// it in the wizard, or open the bulk dialog.
function DownloadTabPanel({view, onEditProfile, onManageProfiles, offeredLink, onOfferedLink, onOpenQueue}: DownloadTabPanelProps): ReactNode {
	return (
		<div className="flex h-full min-h-0 flex-col" data-testid="profiles-download-panel">
			<UrlStreamDeck view={view} onEditProfile={onEditProfile} onManageProfiles={onManageProfiles} offeredLink={offeredLink} onOfferedLink={onOfferedLink} onOpenQueue={onOpenQueue} />
		</div>
	)
}
