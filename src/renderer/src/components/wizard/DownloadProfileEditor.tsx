import {useRef, useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {useProfileDisplayName} from '@renderer/lib/profileName.js'
import {RotateCcw} from 'lucide-react'
import {DEFAULTS} from '@shared/constants.js'
import {isBuiltinDownloadProfileId} from '@shared/downloadProfiles.js'
import {profileFormatLabel} from '@shared/profileFormatLabel.js'
import type {CommonSettings, DownloadProfile, HdrSetting, NativeAudioPreference} from '@shared/types.js'
import {createDownloadProfileDraft, downloadProfileFromDraft, type DownloadProfileDraft, type DownloadProfileDraftAction, updateDownloadProfileDraft, validateDownloadProfileDraft} from '../../store/wizard/downloadProfileDraft.js'
import {Alert, AlertDescription} from '../ui/alert.js'
import {AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle} from '../ui/alert-dialog.js'
import {Badge} from '../ui/badge.js'
import {Button} from '../ui/button.js'
import {Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle} from '../ui/sheet.js'
import {ScrollArea} from '../ui/scroll-area.js'
import {Tabs, TabsContent, TabsList, TabsTrigger} from '../ui/tabs.js'
import {Hint} from '../shared/Hint.js'
import {ProfileIdentityPanel} from './ProfileIdentityPanel.js'
import {ProfileDownloadTypePanel, ProfileMediaPanels} from './ProfileMediaPanels.js'
import {ProfileSubtitlesPanel} from './ProfileSubtitlesPanel.js'
import {ProfileExtrasPanel, ProfileSavingPanel} from './ProfileAdvancedPanel.js'
import {profileStudioRecipePath, profileStudioTabBadges, profileStudioTabIssues, type ProfileStudioTab} from './profileStudioSummary.js'
import {useProfileDestinationControls} from './useProfileDestinationControls.js'
import {subtitleCodeForLanguage} from '@renderer/lib/subtitleLanguageCatalog.js'
import {PathText} from '../shared/PathText.js'

interface ResetProfileAction {
	enabled: boolean
	onReset: () => Promise<void> | void
}

interface DownloadProfileEditorProps {
	commonPaths?: CommonSettings['commonPaths']
	globalDestination?: string
	globalFilenameTemplate?: string
	// Stereo or surround from Settings, shown as what "Use app setting" means.
	globalNativeAudioPreference?: NativeAudioPreference
	globalHdrSetting?: HdrSetting
	initialProfile?: DownloadProfile | null
	onChangeGlobalDestination?: () => Promise<void> | void
	onOpenChange: (open: boolean) => void
	onSave?: (profile: DownloadProfile) => void | Promise<void>
	open: boolean
	resetProfile?: ResetProfileAction
	pinned?: boolean
	onTogglePinned?: (id: string) => void
	onPinCreated?: (id: string) => void
}

function createProfileId(): string {
	if (typeof crypto !== 'undefined') {
		if (typeof crypto.randomUUID === 'function') return crypto.randomUUID()
		if (typeof crypto.getRandomValues === 'function') {
			const bytes = crypto.getRandomValues(new Uint8Array(16))
			bytes[6] = (bytes[6] & 0x0f) | 0x40
			bytes[8] = (bytes[8] & 0x3f) | 0x80
			const hex = [...bytes].map(byte => byte.toString(16).padStart(2, '0'))
			return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10).join('')}`
		}
	}
	return `profile-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

interface ProfileEditorActionsOptions {
	draft: DownloadProfileDraft
	pinOnCreate: boolean
	onPinCreated?: (id: string) => void
	onOpenChange: (open: boolean) => void
	onSave?: (profile: DownloadProfile) => void | Promise<void>
	resetProfile?: ResetProfileAction
}

interface ProfileEditorActions {
	profileActionError: string | null
	setProfileActionError: (error: string | null) => void
	saving: boolean
	saveProfile: () => Promise<void>
	resetProfileOverride: () => Promise<void>
}

// Save and reset, and the editor-wide error either one (or a destination
// action) reports above the form.
function useProfileEditorActions({draft, pinOnCreate, onPinCreated, onOpenChange, onSave, resetProfile}: ProfileEditorActionsOptions): ProfileEditorActions {
	const {t} = useTranslation()
	const [profileActionError, setProfileActionError] = useState<string | null>(null)
	const [saving, setSaving] = useState(false)
	// Each save makes a new profile id, so a second click while the first save
	// is in flight would persist a duplicate. The ref sees it before a re-render.
	const savingRef = useRef(false)

	async function saveProfile(): Promise<void> {
		if (savingRef.current) return
		savingRef.current = true
		setSaving(true)
		setProfileActionError(null)
		const now = new Date().toISOString()
		const isNew = draft.profileId === null
		const profile = downloadProfileFromDraft(draft, now, createProfileId)
		try {
			await onSave?.(profile)
			if (isNew && pinOnCreate) onPinCreated?.(profile.id)
			onOpenChange(false)
		} catch (error) {
			console.error('Failed to save profile settings', error)
			setProfileActionError(t('wizard.profileEditor.error.save'))
		} finally {
			savingRef.current = false
			setSaving(false)
		}
	}

	async function resetProfileOverride(): Promise<void> {
		if (!resetProfile?.enabled) return
		setProfileActionError(null)
		try {
			await resetProfile.onReset()
			onOpenChange(false)
		} catch (error) {
			console.error('Failed to reset profile settings', error)
			setProfileActionError(t('wizard.profileEditor.error.reset'))
		}
	}

	return {profileActionError, setProfileActionError, saving, saveProfile, resetProfileOverride}
}

export function DownloadProfileEditor({
	commonPaths,
	globalDestination = '',
	globalFilenameTemplate = DEFAULTS.filenameTemplate,
	globalNativeAudioPreference = DEFAULTS.nativeAudioPreference,
	globalHdrSetting = DEFAULTS.hdrPreference,
	initialProfile = null,
	onChangeGlobalDestination,
	onOpenChange,
	onSave,
	open,
	resetProfile,
	pinned = false,
	onTogglePinned,
	onPinCreated
}: DownloadProfileEditorProps): ReactNode {
	const {t, i18n} = useTranslation()
	const profileDisplayName = useProfileDisplayName()
	const [draft, setDraft] = useState(() => createDownloadProfileDraft(initialProfile, {fallbackName: t('wizard.profileEditor.defaultName'), subtitleLanguage: subtitleCodeForLanguage(i18n.language)}))
	const [initialSnapshot] = useState(() => JSON.stringify(draft))
	const [discardConfirmOpen, setDiscardConfirmOpen] = useState(false)
	const [activeTab, setActiveTab] = useState<ProfileStudioTab>('basics')
	const [pinOnCreate, setPinOnCreate] = useState(pinned)
	const isDirty = JSON.stringify(draft) !== initialSnapshot
	const handleOpenChange = (nextOpen: boolean): void => {
		if (!nextOpen && isDirty) {
			setDiscardConfirmOpen(true)
			return
		}
		onOpenChange(nextOpen)
	}
	const profileIdForPin = draft.profileId
	const isBuiltin = initialProfile !== null && isBuiltinDownloadProfileId(initialProfile.id)
	const typedName = draft.profileName?.trim() ?? ''
	const catalogueName = initialProfile ? profileDisplayName(initialProfile) : ''
	const editorTitleName = typedName !== '' ? typedName : catalogueName !== '' ? catalogueName : draft.fallbackName
	const validation = validateDownloadProfileDraft(draft)
	const {subfolderInvalid, filenameTemplateError, subtitleLanguagesMissing} = validation

	function updateDraft(action: DownloadProfileDraftAction): void {
		setDraft(current => updateDownloadProfileDraft(current, action))
	}

	const {profileActionError, setProfileActionError, saving, saveProfile, resetProfileOverride} = useProfileEditorActions({draft, pinOnCreate, onPinCreated, onOpenChange, onSave, resetProfile})
	const destinationControls = useProfileDestinationControls({initialProfile, destination: draft.destination, onAction: updateDraft, onActionError: setProfileActionError, onChangeGlobalDestination})
	const tabBadges = profileStudioTabBadges(draft, {t})
	const tabIssues = profileStudioTabIssues(validation)
	const livePreviewProfile = downloadProfileFromDraft(draft, '', () => draft.profileId ?? 'preview')
	const liveSpec = profileFormatLabel(livePreviewProfile, t, i18n.language)
	const liveRecipePath = profileStudioRecipePath(draft, {globalDestination, globalFilenameTemplate})
	const effectivePinned = profileIdForPin !== null ? pinned : pinOnCreate
	const pinHandler = profileIdForPin !== null ? (onTogglePinned ? () => onTogglePinned(profileIdForPin) : undefined) : onPinCreated ? () => setPinOnCreate(current => !current) : undefined

	const studioTabs: readonly {id: ProfileStudioTab; labelKey: `wizard.profileEditor.tabs.${ProfileStudioTab}`}[] = [
		{id: 'basics', labelKey: 'wizard.profileEditor.tabs.basics'},
		{id: 'subtitles', labelKey: 'wizard.profileEditor.tabs.subtitles'},
		{id: 'save', labelKey: 'wizard.profileEditor.tabs.save'},
		{id: 'extras', labelKey: 'wizard.profileEditor.tabs.extras'}
	]

	return (
		<>
			<Sheet open={open} onOpenChange={handleOpenChange}>
				<SheetContent className="gap-0 sm:max-w-2xl" data-testid="profiles-editor-dialog">
					<SheetHeader>
						<div className="flex flex-wrap items-center gap-2">
							<SheetTitle>{initialProfile ? t('wizard.profileEditor.dialogTitleNamed', {profileName: editorTitleName}) : t('wizard.profileEditor.dialogTitle')}</SheetTitle>
							<Badge variant={isBuiltin ? 'secondary' : 'outline'} size="sm" data-testid="profiles-editor-origin-badge">
								{t(isBuiltin ? 'wizard.url.profile.badgeBuiltIn' : 'wizard.url.profile.badgeCustom')}
							</Badge>
						</div>
						<SheetDescription>{t('wizard.profileEditor.dialogDescription')}</SheetDescription>
					</SheetHeader>

					<Tabs
						value={activeTab}
						onValueChange={(next: unknown) => {
							if (next === 'basics' || next === 'subtitles' || next === 'save' || next === 'extras') setActiveTab(next)
						}}
						className="flex min-h-0 flex-1 flex-col gap-0"
					>
						<TabsList className="grid w-full shrink-0 grid-cols-2 gap-1.5 rounded-none border-b border-border bg-secondary px-[22px] py-2.5 group-data-horizontal/tabs:h-auto sm:grid-cols-4" data-testid="profiles-editor-tabs">
							{studioTabs.map(tab => (
								<TabsTrigger
									key={tab.id}
									value={tab.id}
									data-invalid={tabIssues[tab.id] || undefined}
									className="relative h-8 justify-center gap-1 overflow-hidden rounded-deck-chip border border-transparent px-2 text-deck-meta font-bold text-muted-foreground after:hidden data-active:border-accent-border data-active:bg-card data-active:text-selected-foreground"
									data-testid={`profiles-editor-tab-${tab.id}`}
								>
									<span className="min-w-0 truncate">{t(tab.labelKey)}</span>
									<span className="shrink-0 text-deck-micro font-semibold opacity-75">({tabBadges[tab.id]})</span>
									{tabIssues[tab.id] ? <span className="size-1.5 shrink-0 rounded-full bg-destructive" aria-hidden /> : null}
								</TabsTrigger>
							))}
						</TabsList>

						<ScrollArea className="min-h-0 flex-1">
							<div className="px-[22px] py-[18px]">
								{profileActionError ? (
									<Alert variant="destructive" size="sm" className="mb-3.5">
										<AlertDescription>{profileActionError}</AlertDescription>
									</Alert>
								) : null}

								<TabsContent value="basics" className="flex flex-col gap-3.5">
									<ProfileIdentityPanel profileId={draft.profileId} profileName={draft.profileName} fallbackName={draft.fallbackName} profileIcon={draft.profileIcon} pinned={effectivePinned} onTogglePinned={pinHandler} onAction={updateDraft} />

									<ProfileDownloadTypePanel mediaMode={draft.mediaMode} onAction={updateDraft} />

									<ProfileMediaPanels draft={draft} globalNativeAudioPreference={globalNativeAudioPreference} globalHdrSetting={globalHdrSetting} onAction={updateDraft} />
								</TabsContent>

								<TabsContent value="subtitles" className="flex flex-col gap-3.5">
									<ProfileSubtitlesPanel draft={draft} subtitleLanguagesMissing={subtitleLanguagesMissing} onAction={updateDraft} />
								</TabsContent>

								<TabsContent value="save" className="flex flex-col gap-3.5">
									<ProfileSavingPanel draft={draft} validation={validation} commonPaths={commonPaths} globalDestination={globalDestination} globalFilenameTemplate={globalFilenameTemplate} destinationControls={destinationControls} onAction={updateDraft} />
								</TabsContent>

								<TabsContent value="extras" className="flex flex-col gap-3.5">
									<ProfileExtrasPanel draft={draft} onAction={updateDraft} />
								</TabsContent>
							</div>
						</ScrollArea>
					</Tabs>

					<div className="studio-recipe-bar flex flex-wrap items-center justify-between gap-2 border-t border-border px-[22px] py-2 text-deck-micro text-muted-foreground" data-testid="profiles-editor-recipe">
						<span className="font-bold text-selected-foreground" data-testid="profiles-editor-recipe-spec">
							{liveSpec}
						</span>
						<span className="max-w-full truncate font-mono" data-testid="profiles-editor-recipe-path">
							<PathText>{liveRecipePath}</PathText>
						</span>
					</div>

					<ProfileEditorFooter resetProfile={resetProfile} saveDisabled={saving || subfolderInvalid || filenameTemplateError !== null || subtitleLanguagesMissing} onReset={resetProfileOverride} onCancel={() => handleOpenChange(false)} onSave={saveProfile} />
				</SheetContent>
			</Sheet>
			<AlertDialog open={discardConfirmOpen} onOpenChange={setDiscardConfirmOpen}>
				<AlertDialogContent data-testid="profiles-editor-discard-dialog">
					<AlertDialogHeader>
						<AlertDialogTitle>{t('wizard.profileEditor.discard.title')}</AlertDialogTitle>
						<AlertDialogDescription>{t('wizard.profileEditor.discard.description')}</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>{t('wizard.profileEditor.discard.keepEditing')}</AlertDialogCancel>
						<AlertDialogAction
							variant="destructive"
							onClick={() => {
								setDiscardConfirmOpen(false)
								onOpenChange(false)
							}}
							data-testid="profiles-editor-discard-confirm"
						>
							{t('wizard.profileEditor.discard.discard')}
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</>
	)
}

interface ProfileEditorFooterProps {
	resetProfile?: ResetProfileAction
	saveDisabled: boolean
	onReset: () => Promise<void>
	onCancel: () => void
	onSave: () => Promise<void>
}

function ProfileEditorFooter({resetProfile, saveDisabled, onReset, onCancel, onSave}: ProfileEditorFooterProps): ReactNode {
	const {t} = useTranslation()

	return (
		<SheetFooter>
			<div className="flex min-w-0 flex-1">
				{resetProfile ? (
					<Hint label={t(resetProfile.enabled ? 'wizard.profileEditor.action.resetHint' : 'wizard.profileEditor.action.resetDisabledHint')}>
						<Button type="button" variant="ghost" onClick={() => void onReset()} disabled={!resetProfile.enabled} focusableWhenDisabled>
							<RotateCcw data-icon="inline-start" aria-hidden />
							{t('wizard.profileEditor.action.reset')}
						</Button>
					</Hint>
				) : null}
			</div>
			<div className="flex flex-col-reverse gap-2 sm:flex-row">
				<Button type="button" variant="outline" onClick={onCancel}>
					{t('common.cancel')}
				</Button>
				<Hint label={saveDisabled ? t('wizard.profileEditor.action.saveDisabledHint') : undefined}>
					<Button variant="glow" type="button" onClick={() => void onSave()} disabled={saveDisabled} focusableWhenDisabled>
						{t('wizard.profileEditor.action.save')}
					</Button>
				</Hint>
			</div>
		</SheetFooter>
	)
}
