import {useMemo, useState, useRef, type ReactNode, type RefObject} from 'react'
import type {TFunction} from 'i18next'
import {useTranslation} from 'react-i18next'
import {DndContext, PointerSensor, closestCenter, useSensor, useSensors, type Announcements, type DragEndEvent, type UniqueIdentifier} from '@dnd-kit/core'
import {SortableContext, rectSortingStrategy, sortableKeyboardCoordinates, useSortable} from '@dnd-kit/sortable'
import {CSS} from '@dnd-kit/utilities'
import {Check, FolderOpen, GripVertical, PenLine, Pin, RotateCcw, Trash2} from 'lucide-react'
import {downloadProfileOrigin} from '@shared/downloadProfiles.js'
import type {DownloadProfile, DownloadProfilesPrefs} from '@shared/types.js'
import {KeyboardSortSensor} from '@renderer/lib/keyboardSortSensor.js'
import {cn} from '@renderer/lib/utils.js'
import {Badge} from '../ui/badge.js'
import {Button} from '../ui/button.js'
import {Switch} from '../ui/switch.js'
import {Tooltip, TooltipContent, TooltipTrigger} from '../ui/tooltip.js'
import {useProfileDisplayName} from '@renderer/lib/profileName.js'
import {pinnedProfileOptions} from './pinnedProfiles.js'
import {profilePickerOptions} from './profilePickerOptions.js'
import {PinnedProfileDock} from './PinnedProfileDock.js'
import {ProfileLibraryToolbar} from './ProfileLibraryToolbar.js'
import {matchesProfileFilter, matchesProfileSearch, profileFilterCounts, profileSearchText, type ProfileDensity, type ProfileFilter} from './profileLibraryFilter.js'
import {profileFormatLabel} from '@shared/profileFormatLabel.js'
import {PROFILE_ICONS} from './downloadProfileVisuals.js'
import {Hint} from '../shared/Hint.js'
import {ProfileSummaryContent} from './ProfileSummaryContent.js'
import {useProfileDestinations} from './useProfileDestinations.js'
import {profileSpecLabel} from './profileSpecLabel.js'
import {profileCapabilityTags} from './profileStudioSummary.js'
import {PathText} from '../shared/PathText.js'

interface ProfilesManageTabProps {
	activeProfile: DownloadProfile
	onEdit: (profile: DownloadProfile | null) => void
	onMove: (id: string, targetId: string) => void
	onPick: (profile: DownloadProfile) => void
	onRemove: (profile: DownloadProfile) => void
	onToggleEnabled: (id: string, enabled: boolean) => void
	onTogglePinned: (id: string) => void
	onReorderPinned: (id: string, targetId: string) => void
	onPreviewUrl?: () => void
	profiles: DownloadProfile[]
	profilesPrefs: DownloadProfilesPrefs | undefined
}

// A card drags from anywhere on it with the pointer; the keyboard picks it up
// from its grip only, so Space and Enter on its other controls keep working.
export function ProfilesManageTab({activeProfile, onEdit, onMove, onPick, onRemove, onToggleEnabled, onTogglePinned, onReorderPinned, onPreviewUrl, profiles, profilesPrefs}: ProfilesManageTabProps): ReactNode {
	const {t, i18n} = useTranslation()
	const [filter, setFilter] = useState<ProfileFilter>('all')
	const [density, setDensity] = useState<ProfileDensity>('grid')
	const [query, setQuery] = useState('')
	const enabledCount = profiles.filter(profile => profile.enabled).length
	const pinned = pinnedProfileOptions(profilesPrefs, profilePickerOptions(profilesPrefs, {current: activeProfile}))
	// What the URL screen actually shows, pins or the fallback it stands in
	// for: a card must not offer to pin a profile that is already up there.
	const pinnedIds = useMemo(() => new Set(pinned.map(option => option.profile.id)), [pinned])
	const pinnedOrder = pinned.map(option => option.profile.id)
	const destinationOf = useProfileDestinations()
	const visibleIds = useMemo(() => new Set(profiles.filter(profile => profile.enabled).map(profile => profile.id)), [profiles])
	const validPinCount = (profilesPrefs?.pinned ?? []).filter(id => visibleIds.has(id)).length
	const waiting = Math.max(validPinCount - pinned.length, 0)
	const counts = profileFilterCounts(profiles, pinnedIds)
	const sortable = filter === 'all' && query.trim() === ''
	const suppressClickRef = useRef(false)
	const sensors = useSensors(useSensor(PointerSensor, {activationConstraint: {distance: 6}}), useSensor(KeyboardSortSensor, {coordinateGetter: sortableKeyboardCoordinates}))

	const nameOf = useProfileDisplayName()
	const unpinnedActiveName = pinnedIds.has(activeProfile.id) ? null : nameOf(activeProfile)
	const shown = useMemo(
		() =>
			profiles.filter(profile => {
				if (!matchesProfileFilter(profile, filter, pinnedIds)) return false
				return matchesProfileSearch(profileSearchText(nameOf(profile), profileFormatLabel(profile, t, i18n.language), profile.output.kind === 'fixed' ? profile.output.dir : ''), query)
			}),
		[profiles, filter, pinnedIds, query, nameOf, t, i18n.language]
	)
	const nameAt = (id: UniqueIdentifier): string => {
		const profile = profiles.find(item => item.id === id)
		return profile ? nameOf(profile) : String(id)
	}
	const placeOf = (id: UniqueIdentifier): {position: number; count: number} => ({position: profiles.findIndex(profile => profile.id === id) + 1, count: profiles.length})
	// A pick-up is also over its own slot at once; announcing that would replace
	// the pick-up message before a screen reader reads it.
	const movedRef = useRef(false)
	const announcements: Announcements = {
		onDragStart: ({active}) => {
			movedRef.current = false
			return t('wizard.url.profile.movePickedUp', {profileName: nameAt(active.id), ...placeOf(active.id)})
		},
		onDragOver: ({active, over}) => {
			if (!over || (over.id === active.id && !movedRef.current)) return undefined
			movedRef.current = true
			return t('wizard.url.profile.moveOver', {profileName: nameAt(active.id), ...placeOf(over.id)})
		},
		onDragEnd: ({active, over}) => t('wizard.url.profile.moveDropped', {profileName: nameAt(active.id), ...placeOf(over?.id ?? active.id)}),
		onDragCancel: ({active}) => t('wizard.url.profile.moveCancelled', {profileName: nameAt(active.id), ...placeOf(active.id)})
	}

	const endDrag = (): void => {
		suppressClickRef.current = true
		window.setTimeout(() => {
			suppressClickRef.current = false
		}, 0)
	}
	const onDragEnd = ({active, over}: DragEndEvent): void => {
		endDrag()
		if (over && active.id !== over.id) onMove(String(active.id), String(over.id))
	}

	return (
		<div className="@container flex flex-col gap-4">
			{/* What the URL screen will show, above the list that decides it. */}
			<PinnedProfileDock pinned={pinned} waiting={waiting} unpinnedActiveName={unpinnedActiveName} spec={option => profileSpecLabel(option.profile, t)} onPick={option => onPick(option.profile)} onUnpin={onTogglePinned} onReorder={onReorderPinned} onPreview={onPreviewUrl} />
			<div data-testid="profiles-manage-tab">
				<div className="pb-3">
					<ProfileLibraryToolbar filter={filter} counts={counts} density={density} query={query} onFilter={setFilter} onDensity={setDensity} onQuery={setQuery} />
				</div>
				<DndContext sensors={sensors} collisionDetection={closestCenter} accessibility={{announcements, screenReaderInstructions: {draggable: t('wizard.url.profile.moveInstructions')}, container: document.body}} onDragEnd={onDragEnd} onDragCancel={endDrag}>
					<SortableContext items={shown.map(profile => profile.id)} strategy={rectSortingStrategy}>
						<div className={cn('grid gap-3', density === 'grid' ? 'md:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1')}>
							{shown.map(profile => (
								<ManagedProfileCard
									key={profile.id}
									t={t}
									profile={profile}
									active={activeProfile.id === profile.id}
									profilesPrefs={profilesPrefs}
									canToggleOff={profile.enabled ? enabledCount > 1 : true}
									sortable={sortable}
									pinIndex={pinnedOrder.includes(profile.id) ? pinnedOrder.indexOf(profile.id) : null}
									density={density}
									destination={destinationOf(profile)}
									format={`${profileFormatLabel(profile, t, i18n.language)} • ${profileSpecLabel(profile, t)}`}
									description={profileFormatLabel(profile, t, i18n.language)}
									suppressClickRef={suppressClickRef}
									onEdit={onEdit}
									onPick={onPick}
									onRemove={onRemove}
									onToggleEnabled={onToggleEnabled}
									pinned={pinnedIds.has(profile.id)}
									onTogglePinned={onTogglePinned}
								/>
							))}
							{shown.length === 0 ? (
								<p className="col-span-full flex flex-wrap items-center justify-center gap-2 py-10 text-deck-action text-muted-foreground" data-testid="profiles-library-empty">
									{t('wizard.url.profile.libraryEmpty')}
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => {
											setFilter('all')
											setQuery('')
										}}
										data-testid="profiles-library-empty-clear"
									>
										{t('wizard.url.profile.libraryEmptyClear')}
									</Button>
								</p>
							) : null}
						</div>
					</SortableContext>
				</DndContext>
			</div>
		</div>
	)
}

interface ManagedProfileCardProps {
	t: TFunction
	profile: DownloadProfile
	active: boolean
	profilesPrefs: DownloadProfilesPrefs | undefined
	canToggleOff: boolean
	suppressClickRef: RefObject<boolean>
	onEdit: (profile: DownloadProfile) => void
	onPick: (profile: DownloadProfile) => void
	onRemove: (profile: DownloadProfile) => void
	onToggleEnabled: (id: string, enabled: boolean) => void
	pinned: boolean
	onTogglePinned: (id: string) => void
	sortable: boolean
	pinIndex: number | null
	density: ProfileDensity
	destination: string
	format: string
	// What the card says out loud: the picks alone, without the codec the
	// visible line adds, so a screen reader hears one clean sentence.
	description: string
}

function ManagedProfileCard({t, profile, active, profilesPrefs, canToggleOff, pinned, pinIndex, density, destination, format, description, sortable, suppressClickRef, onEdit, onPick, onRemove, onToggleEnabled, onTogglePinned}: ManagedProfileCardProps): ReactNode {
	const nameOf = useProfileDisplayName()
	const {attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging} = useSortable({id: profile.id, disabled: !sortable, attributes: {roleDescription: t('wizard.url.profile.movableProfile')}})
	const origin = downloadProfileOrigin(profile, profilesPrefs)
	const isCustom = origin.kind === 'custom'
	const canRemove = isCustom || origin.overridden
	const Icon = PROFILE_ICONS[profile.icon]
	const name = nameOf(profile)
	const list = density === 'list'
	const capabilities = profileCapabilityTags(profile)

	return (
		<article
			ref={setNodeRef}
			{...listeners}
			style={{transform: CSS.Translate.toString(transform), transition}}
			onClickCapture={event => {
				if (!suppressClickRef.current) return
				event.preventDefault()
				event.stopPropagation()
			}}
			data-dragging={isDragging || undefined}
			data-active={active || undefined}
			data-disabled-profile={!profile.enabled || undefined}
			className={cn(
				'relative flex flex-col gap-3 rounded-2xl border-[1.5px] p-[14px_16px] transition-all',
				active ? 'card-active-fill border-accent-border shadow-accent-soft' : 'border-border bg-card hover:border-border-strong',
				!profile.enabled && 'opacity-80 hover:opacity-100',
				list && 'flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 md:flex-row md:flex-nowrap',
				isDragging && 'z-20 cursor-grabbing outline-2 outline-offset-2 outline-primary/70'
			)}
			data-testid={`profiles-manage-card-${profile.id}`}
		>
			<div className={cn('flex items-start gap-2.5', list && 'min-w-0 flex-1 items-center')}>
				<Button
					ref={setActivatorNodeRef}
					{...attributes}
					type="button"
					variant="ghost"
					size="icon-sm"
					className={cn('shrink-0 touch-none text-subtle-foreground', isDragging ? 'cursor-grabbing' : 'cursor-grab')}
					aria-label={t('wizard.url.profile.moveHandleAria', {profileName: name})}
					data-testid={`profiles-manage-card-${profile.id}-move`}
				>
					<GripVertical />
				</Button>
				<span className={cn('grid size-[38px] shrink-0 place-items-center rounded-deck-control border [&_svg]:size-[18px]', active ? 'border-transparent bg-primary text-primary-foreground' : 'border-border bg-secondary text-selected')}>
					<Icon aria-hidden />
				</span>
				<span className="min-w-0 flex-1">
					<span className="flex flex-wrap items-center gap-1.5">
						{/* The card says what the profile does in a line; the rest of it
						    waits in a hint beside the card, which opens without moving
						    anything on the card itself. */}
						<Hint label={<ProfileSummaryContent profile={profile} />} delay={600} side="inline-end">
							<Button type="button" variant="ghost" size="sm" aria-pressed={active} aria-description={description} disabled={!profile.enabled} focusableWhenDisabled className="h-auto p-0 text-title font-bold" onClick={() => onPick(profile)} data-testid={`profiles-manage-card-${profile.id}-picker`}>
								<span data-testid={`profiles-manage-card-${profile.id}-title`}>{name}</span>
							</Button>
						</Hint>
						<span className={cn(active ? undefined : 'invisible')} aria-hidden={!active}>
							<ProfileTag tone="lime">{t('wizard.url.profile.active')}</ProfileTag>
						</span>
						{isCustom ? <ProfileTag tone="accent">{t('wizard.url.profile.custom')}</ProfileTag> : null}
						{!isCustom && origin.overridden ? <ProfileTag tone="accent">{t('wizard.url.profile.modified')}</ProfileTag> : null}
						{!profile.enabled ? <ProfileTag tone="muted">{t('wizard.url.profile.hidden')}</ProfileTag> : null}
						{capabilities.subtitles ? <ProfileTag tone="muted">{t('wizard.url.profile.capabilitySubtitles')}</ProfileTag> : null}
						{capabilities.sponsorBlock ? <ProfileTag tone="muted">{t('wizard.url.profile.capabilitySponsorBlock')}</ProfileTag> : null}
						{capabilities.override ? <ProfileTag tone="muted">{t('wizard.url.profile.capabilityOverride')}</ProfileTag> : null}
					</span>
					<span className="mt-1 block truncate text-deck-meta text-muted-foreground" data-testid={`profiles-manage-card-${profile.id}-spec`}>
						{format}
					</span>
				</span>
				<Button
					type="button"
					variant={pinned ? 'default' : 'outline'}
					size="icon-sm"
					onClick={() => onTogglePinned(profile.id)}
					aria-pressed={pinned}
					aria-label={t(pinned ? 'wizard.url.profile.unpinAria' : 'wizard.url.profile.pinAria', {profileName: name})}
					className="shrink-0"
					data-testid={`profiles-manage-card-${profile.id}-pin`}
				>
					<Pin aria-hidden />
				</Button>
			</div>

			{/* Where this profile saves, and which slot it holds on the URL screen. */}
			<span className={cn('flex items-center justify-between gap-2 rounded-deck-inner border border-border bg-secondary px-2.5 py-[5px] font-mono text-deck-micro text-subtle-foreground', list && 'max-w-[16rem] shrink-0')}>
				<span className="flex min-w-0 items-center gap-1.5">
					<FolderOpen aria-hidden className="size-3.5 shrink-0" />
					<span className="truncate">
						<PathText>{destination}</PathText>
					</span>
				</span>
				{pinIndex === null ? null : (
					<span className="shrink-0 font-bold text-selected" data-testid={`profiles-manage-card-${profile.id}-slot`}>
						{t('wizard.url.profile.urlSlot', {index: pinIndex + 1})}
					</span>
				)}
			</span>

			<div className={cn('flex items-center justify-between gap-2', list && 'shrink-0')}>
				<div className="flex items-center gap-1.5">
					{active ? (
						<span className="inline-flex min-w-[5.75rem] items-center justify-center gap-1.5 rounded-deck-inner border border-primary bg-accent px-2.5 py-[5px] text-deck-meta font-semibold text-selected" data-testid={`profiles-manage-card-${profile.id}-selected`}>
							<Check aria-hidden className="size-3.5" data-testid={`profiles-manage-card-${profile.id}-check`} />
							{t('wizard.url.profile.selected')}
						</span>
					) : (
						<Button type="button" variant="outline" size="sm" className="min-w-[5.75rem]" onClick={() => onPick(profile)} data-testid={`profiles-manage-card-${profile.id}-use`}>
							{t('wizard.url.profile.use')}
						</Button>
					)}
					<Button type="button" variant="outline" size="sm" onClick={() => onEdit(profile)} data-testid={`profiles-manage-card-${profile.id}-edit`}>
						<PenLine data-icon="inline-start" />
						{t('wizard.url.profile.edit')}
					</Button>
					{canRemove && (!isCustom || canToggleOff) ? (
						<Button
							type="button"
							variant="outline"
							size="icon-sm"
							onClick={() => onRemove(profile)}
							aria-label={t(isCustom ? 'wizard.url.profile.removeNamed' : 'wizard.url.profile.resetNamed', {profileName: name})}
							className={cn(isCustom && 'hover:border-destructive hover:text-destructive')}
							data-testid={`profiles-manage-card-${profile.id}-remove`}
						>
							{isCustom ? <Trash2 aria-hidden /> : <RotateCcw aria-hidden />}
						</Button>
					) : null}
				</div>
				<Tooltip>
					<TooltipTrigger
						render={props => (
							<span {...props} className="inline-flex items-center gap-1.5">
								<span className="text-deck-micro text-subtle-foreground" data-testid={`profiles-manage-card-${profile.id}-visibility`}>
									{t(profile.enabled ? 'wizard.url.profile.visible' : 'wizard.url.profile.hiddenToggle')}
								</span>
								<Switch
									checked={profile.enabled}
									disabled={!canToggleOff}
									onCheckedChange={next => {
										if (!canToggleOff && profile.enabled) return
										onToggleEnabled(profile.id, next)
									}}
									aria-label={t('wizard.url.profile.enableToggleAria', {profileName: name})}
									data-testid={`profiles-manage-card-${profile.id}-enabled-toggle`}
								/>
							</span>
						)}
					/>
					{!canToggleOff ? <TooltipContent>{t('wizard.url.profile.lastEnabledHint')}</TooltipContent> : null}
				</Tooltip>
			</div>
		</article>
	)
}

function ProfileTag({tone, children}: {tone: 'lime' | 'accent' | 'muted'; children: ReactNode}): ReactNode {
	return (
		<Badge variant={tone === 'lime' ? 'default' : tone === 'accent' ? 'outline' : 'secondary'} size="sm" className={cn('rounded-full font-bold', tone === 'accent' && 'border-primary bg-accent text-selected')}>
			{children}
		</Badge>
	)
}
