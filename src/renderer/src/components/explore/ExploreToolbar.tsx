import {useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {ArrowLeft, ArrowRight, ChevronDown, House, Maximize2, Minimize2, Play, RotateCw, ShieldAlert, ShieldCheck, ShieldEllipsis, ShieldOff, Shrink, Expand, Volume2, VolumeX, WandSparkles, Zap, type LucideIcon} from 'lucide-react'
import type {ExploreAdBlockStatus, ExploreSearchEngine, ListKind} from '@shared/schemas.js'
import type {DownloadProfile, DownloadProfileRef, ExploreNavigateCommand, ExploreViewState} from '@shared/types.js'
import type {DownloadProfileActionModel} from '../wizard/downloadProfileActions.js'
import {ProfilePickerMenu} from '../wizard/ProfilePicker.js'
import {DOWNLOAD_LIST_KEY, LIST_KIND_ICONS, LIST_TITLE_KEY} from '../wizard/listKindCopy.js'
import {cn} from '@renderer/lib/utils.js'
import {Button} from '../ui/button.js'
import {ButtonGroup} from '../ui/button-group.js'
import {Popover, PopoverTrigger} from '../ui/popover.js'
import {Hint} from '../shared/Hint.js'
import {NativeViewPointerEntries} from '../shared/nativeViewPointerEntries.js'
import {useAppStore} from '../../store/useAppStore.js'
import {Spinner} from '../ui/spinner.js'
import {Toggle} from '../ui/toggle.js'
import {ExploreAddressBar} from './ExploreAddressBar.js'
import {ExploreZoomControl} from './ExploreZoomControl.js'
import {useProfileDisplayName} from '@renderer/lib/profileName.js'

// What the profile menu's picks and actions do; the home owns the editor and the tabs.
export interface ExploreProfileMenuActions {
	onPickProfile: (ref: DownloadProfileRef) => void
	onEditProfile: (profile: DownloadProfile) => void
	onNewProfile: () => void
	onManageProfiles: () => void
}

interface ExploreToolbarProps {
	state: ExploreViewState
	// Optional override for tests; production subscribes directly inside the toolbar
	// so pointer-entry increments never re-render the parent Explore tab or viewport.
	pointerEntries?: number
	grabbable: boolean
	// The kind of list the page's link names beside its video; null for a plain link.
	listKind: ListKind | null
	profiles: DownloadProfileActionModel
	profileMenu: ExploreProfileMenuActions
	onNavigate: (command: ExploreNavigateCommand) => void
	// Where plain text typed in the address bar is searched.
	searchEngine: ExploreSearchEngine
	// Enter in the address bar; resolves true when the view navigates.
	onSubmitAddress: (text: string) => Promise<boolean>
	onAddressEdit: () => void
	onDownload: () => void
	// This video: the page's video with the active profile, no question.
	onDownloadVideo: () => void
	onInteractive: () => void
	onToggleAdBlock: (enabled: boolean) => void
	sniffCount: number | null
	onSniff: () => void
	muted: boolean
	onToggleMuted: (muted: boolean) => void
	focusMode: boolean
	onToggleFocusMode: (focus: boolean) => void
	autoDownload: boolean
	autoDownloadProfileName: string
	onToggleAutoDownload: (enabled: boolean) => void
	// The page's zoom factor (1 = 100%) and its change.
	zoom: number
	onZoomChange: (zoom: number) => Promise<void>
	// Compact app chrome: an icon-only tab bar and a slim footer, for more page.
	compact: boolean
	onToggleCompact: (compact: boolean) => void
}

const AD_BLOCK_ICONS: Record<ExploreAdBlockStatus, LucideIcon> = {off: ShieldOff, starting: ShieldEllipsis, on: ShieldCheck, unavailable: ShieldAlert}
const AD_BLOCK_STATUS_KEY = {off: 'explore.toolbar.adBlock.off', starting: 'explore.toolbar.adBlock.starting', on: 'explore.toolbar.adBlock.on', unavailable: 'explore.toolbar.adBlock.unavailable'} as const satisfies Record<ExploreAdBlockStatus, string>

// P2-R36: pressed while the setting is on, whatever came of it; the icon and
// the tooltip say which.
function AdBlockToggle({status, blocked, onToggle}: {status: ExploreAdBlockStatus; blocked: number; onToggle: (enabled: boolean) => void}): ReactNode {
	const {t} = useTranslation()
	const Icon = AD_BLOCK_ICONS[status]
	const enabled = status !== 'off'
	return (
		<Hint
			label={
				<div className="flex flex-col gap-0.5">
					<span>{t(AD_BLOCK_STATUS_KEY[status])}</span>
					{enabled && blocked > 0 ? <span>{t('explore.toolbar.adBlock.blocked', {count: blocked})}</span> : null}
					<span>{t('explore.toolbar.adBlock.accountNote')}</span>
				</div>
			}
		>
			<Toggle variant="outline" size="icon-sm" pressed={enabled} onPressedChange={onToggle} aria-label={t('explore.toolbar.adBlock.aria')} data-adblock={status} data-testid="explore-adblock">
				<Icon className={status === 'unavailable' ? 'text-warning' : undefined} aria-hidden />
			</Toggle>
		</Hint>
	)
}

// Pressed while the page is silenced. A page off screen is silent anyway; this
// is the one the user asked for, and it survives a reload.
function MuteToggle({muted, onToggle}: {muted: boolean; onToggle: (muted: boolean) => void}): ReactNode {
	const {t} = useTranslation()
	const Icon = muted ? VolumeX : Volume2
	return (
		<Hint label={muted ? t('explore.toolbar.unmute') : t('explore.toolbar.mute')}>
			<Toggle variant="outline" size="icon-sm" pressed={muted} onPressedChange={onToggle} aria-label={t('explore.toolbar.mute')} data-testid="explore-mute">
				<Icon aria-hidden />
			</Toggle>
		</Hint>
	)
}

// Cinema focus: the rail steps out and the page takes its width. Escape, or
// pressing it again, puts the chrome back.
function FocusToggle({focus, onToggle}: {focus: boolean; onToggle: (focus: boolean) => void}): ReactNode {
	const {t} = useTranslation()
	const Icon = focus ? Shrink : Expand
	return (
		<Hint label={focus ? t('explore.toolbar.focusExit') : t('explore.toolbar.focus')}>
			<Toggle variant="outline" size="icon-sm" pressed={focus} onPressedChange={onToggle} aria-label={t('explore.toolbar.focus')} data-testid="explore-focus">
				<Icon aria-hidden />
			</Toggle>
		</Hint>
	)
}

// Pressed while a copied link should start downloading by itself, with the
// profile the URL screen has active. The hint names that profile, because the
// press is otherwise a promise with no visible terms.
function AutoDownloadToggle({enabled, profileName, onToggle}: {enabled: boolean; profileName: string; onToggle: (enabled: boolean) => void}): ReactNode {
	const {t} = useTranslation()
	return (
		<Hint label={t('explore.toolbar.autoDownload.hint', {profileName})}>
			<Toggle variant="outline" size="icon-sm" pressed={enabled} onPressedChange={onToggle} aria-label={t('explore.toolbar.autoDownload.aria')} data-testid="explore-auto-download">
				<Zap aria-hidden />
			</Toggle>
		</Hint>
	)
}

// Pressed while the app chrome is compact; the icon shows what a press does.
function CompactToggle({compact, onToggle}: {compact: boolean; onToggle: (compact: boolean) => void}): ReactNode {
	const {t} = useTranslation()
	const label = compact ? t('explore.toolbar.fullLayout') : t('explore.toolbar.compactLayout')
	const Icon = compact ? Maximize2 : Minimize2
	return (
		<Hint label={label}>
			<Toggle variant="outline" size="icon-sm" pressed={compact} onPressedChange={onToggle} aria-label={t('explore.toolbar.compactLayout')} data-testid="explore-compact-toggle">
				<Icon aria-hidden />
			</Toggle>
		</Hint>
	)
}

// The profile menu is a DOM popup, so the view hides while it is open (the
// viewport's overlay rule), like for any dialog. A button that cannot act yet
// stays focusable (`focusableWhenDisabled`, so aria-disabled instead of
// disabled): the browser fires no hover on a disabled button, and that is when
// its tooltip has to say why.
export function ExploreToolbar({
	state,
	pointerEntries,
	grabbable,
	listKind,
	profiles,
	profileMenu,
	onNavigate,
	searchEngine,
	onSubmitAddress,
	onAddressEdit,
	onDownload,
	onDownloadVideo,
	onInteractive,
	onToggleAdBlock,
	sniffCount,
	onSniff,
	muted,
	onToggleMuted,
	focusMode,
	onToggleFocusMode,
	autoDownload,
	autoDownloadProfileName,
	onToggleAutoDownload,
	zoom,
	onZoomChange,
	compact,
	onToggleCompact
}: ExploreToolbarProps): ReactNode {
	const {t} = useTranslation()
	const storePointerEntries = useAppStore(s => s.explorePointerEntries)
	const resolvedPointerEntries = pointerEntries ?? storePointerEntries
	const nameOf = useProfileDisplayName()
	const [menuOpen, setMenuOpen] = useState(false)
	const {activeProfile, ActiveIcon} = profiles
	const blocked = !grabbable
	const grabHint = grabbable ? undefined : t('explore.toolbar.grabUnavailable')
	const profileName = nameOf(activeProfile)
	// No profile name on a button: the profile is in the hint, on every link. On a
	// link that names a video and a list the filled segment names the list and asks.
	const downloadLabel = listKind ? t(DOWNLOAD_LIST_KEY[listKind]) : t('explore.toolbar.download')
	const downloadHint = `${listKind ? t(LIST_TITLE_KEY[listKind]) : downloadLabel} · ${t('wizard.listPrompt.withProfile', {profileName})}`
	const thisVideoLabel = t('explore.toolbar.thisVideo')
	const thisVideoHint = t('explore.toolbar.thisVideoHint', {profileName})
	const DownloadIcon = listKind ? LIST_KIND_ICONS[listKind] : ActiveIcon
	// Compact shrinks the group to icons, named in their tooltips; a plain link keeps its label, which truncates.
	const iconsOnly = compact && listKind !== null
	const interactiveHint = t('explore.toolbar.interactiveHint')
	return (
		<NativeViewPointerEntries value={resolvedPointerEntries}>
			{/* Unified omnibar + contextual download dock matching the browser toolbar layout. */}
			<div role="toolbar" aria-label={t('explore.toolbar.aria')} className="flex min-w-0 flex-wrap items-center gap-2 border-b border-border bg-card px-3 py-2 @4xl:flex-nowrap" data-testid="explore-toolbar">
				<div className="flex min-w-0 flex-1 basis-full items-center gap-1.5 @4xl:basis-0" data-testid="explore-address-row">
					<div className="flex shrink-0 items-center gap-0.5">
						<Hint label={t('explore.toolbar.back')}>
							<Button type="button" variant="ghost" size="icon-sm" aria-label={t('explore.toolbar.back')} disabled={!state.canGoBack} focusableWhenDisabled onClick={() => onNavigate({kind: 'back'})}>
								<ArrowLeft className="rtl:rotate-180" aria-hidden />
							</Button>
						</Hint>
						<Hint label={t('explore.toolbar.forward')}>
							<Button type="button" variant="ghost" size="icon-sm" aria-label={t('explore.toolbar.forward')} disabled={!state.canGoForward} focusableWhenDisabled onClick={() => onNavigate({kind: 'forward'})}>
								<ArrowRight className="rtl:rotate-180" aria-hidden />
							</Button>
						</Hint>
						<Hint label={t('explore.toolbar.reload')}>
							<Button type="button" variant="ghost" size="icon-sm" aria-label={t('explore.toolbar.reload')} onClick={() => onNavigate({kind: 'reload'})}>
								{state.loading ? <Spinner aria-hidden /> : <RotateCw aria-hidden />}
							</Button>
						</Hint>
						<Hint label={t('explore.toolbar.home')}>
							<Button type="button" variant="ghost" size="icon-sm" aria-label={t('explore.toolbar.home')} onClick={() => onNavigate({kind: 'home'})}>
								<House aria-hidden />
							</Button>
						</Hint>
					</div>
					<ExploreAddressBar
						url={state.url}
						searchEngine={searchEngine}
						onSubmit={onSubmitAddress}
						onEdit={onAddressEdit}
						trailing={
							grabbable ? (
								<Hint label={t('explore.sniffer.open')}>
									<Button type="button" variant="outline" size="xs" onClick={onSniff} className="explore-sniff-pill max-w-28 min-w-0 shrink gap-1.5 rounded-deck-inner text-deck-micro font-bold @sm:max-w-44" data-testid="explore-sniff-pill">
										<span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden />
										<span className="truncate">{sniffCount === null ? t('explore.sniffer.title') : t('explore.sniffer.detected', {count: sniffCount})}</span>
									</Button>
								</Hint>
							) : null
						}
					/>
				</div>

				<div className="flex min-w-0 flex-1 basis-full flex-wrap items-center justify-end gap-1.5 @4xl:flex-none @4xl:basis-auto" data-testid="explore-action-row">
					<div className="flex min-w-0 max-w-full items-center gap-1.5 sm:me-auto" data-testid="explore-download-cluster">
						<Popover open={menuOpen} onOpenChange={setMenuOpen}>
							<ButtonGroup className="explore-split-cta min-w-0 rounded-deck-control" data-grabbable={grabbable || undefined}>
								{listKind ? (
									<Hint label={grabHint ?? thisVideoHint}>
										<Button type="button" size={iconsOnly ? 'icon-sm' : 'sm'} variant="outline" disabled={blocked} focusableWhenDisabled aria-label={iconsOnly ? thisVideoLabel : undefined} aria-description={grabHint ?? thisVideoHint} onClick={onDownloadVideo} className="shrink-0" data-testid="explore-download-video">
											<Play data-icon={iconsOnly ? undefined : 'inline-start'} aria-hidden />
											{iconsOnly ? null : <span>{thisVideoLabel}</span>}
										</Button>
									</Hint>
								) : null}
								<Hint label={grabHint ?? downloadHint}>
									<Button
										type="button"
										size={iconsOnly ? 'icon-sm' : 'sm'}
										variant={blocked ? 'outline' : 'default'}
										disabled={blocked}
										focusableWhenDisabled
										aria-label={iconsOnly ? downloadLabel : undefined}
										aria-description={grabHint ?? downloadHint}
										onClick={onDownload}
										className={cn('shrink font-extrabold', !iconsOnly && 'min-w-8')}
										data-testid="explore-download"
										data-list-kind={listKind ?? undefined}
									>
										<DownloadIcon data-icon={iconsOnly ? undefined : 'inline-start'} aria-hidden />
										{iconsOnly ? null : <span className="min-w-0 truncate">{downloadLabel}</span>}
									</Button>
								</Hint>
								<Hint label={grabHint ?? t('wizard.url.profile.switchTitle')}>
									<PopoverTrigger
										render={
											<Button
												type="button"
												size="icon-sm"
												variant={blocked ? 'outline' : 'default'}
												disabled={blocked}
												focusableWhenDisabled
												aria-description={grabHint}
												aria-label={t('wizard.url.profile.switchAria', {profileName})}
												className="explore-split-drop"
												data-grabbable={grabbable || undefined}
												data-testid="explore-profile-trigger"
											>
												<ChevronDown aria-hidden />
											</Button>
										}
									/>
								</Hint>
							</ButtonGroup>
							<ProfilePickerMenu layout="grid" options={profiles.options} editProfile={activeProfile} onClose={() => setMenuOpen(false)} testIdPrefix="explore" {...profileMenu} />
						</Popover>
						<Hint label={grabHint ?? interactiveHint}>
							<Button type="button" size="icon-sm" variant="outline" aria-label={interactiveHint} aria-description={grabHint} disabled={blocked} focusableWhenDisabled onClick={onInteractive} data-testid="explore-interactive">
								<WandSparkles aria-hidden />
							</Button>
						</Hint>
					</div>
					<span className="mx-0.5 hidden h-5 w-px shrink-0 bg-border @4xl:block" aria-hidden />
					<AdBlockToggle status={state.adBlock} blocked={state.adBlockCount} onToggle={onToggleAdBlock} />
					<MuteToggle muted={muted} onToggle={onToggleMuted} />
					<FocusToggle focus={focusMode} onToggle={onToggleFocusMode} />
					<AutoDownloadToggle enabled={autoDownload} profileName={autoDownloadProfileName} onToggle={onToggleAutoDownload} />
					<ExploreZoomControl zoom={zoom} onChange={onZoomChange} />
					<CompactToggle compact={compact} onToggle={onToggleCompact} />
				</div>
			</div>
		</NativeViewPointerEntries>
	)
}
