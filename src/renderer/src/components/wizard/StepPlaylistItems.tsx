import {useMemo, useState, type ReactNode} from 'react'
import {useShallow} from 'zustand/react/shallow'
import {useTranslation} from 'react-i18next'
import {Info, Layers} from 'lucide-react'
import {useAppStore} from '../../store/useAppStore.js'
import {Alert, AlertDescription, AlertTitle} from '../ui/alert.js'
import {Badge} from '../ui/badge.js'
import {Button} from '../ui/button.js'
import {Card} from '../ui/card.js'
import {Empty, EmptyDescription, EmptyHeader, EmptyTitle} from '../ui/empty.js'
import {Tooltip, TooltipTrigger, TooltipContent} from '../ui/tooltip.js'
import {WizardStepFooterActions} from './WizardStepFooterActions.js'
import {allDownloadProfiles, enabledDownloadProfiles, resolveChosenDownloadProfile} from '@shared/downloadProfiles.js'
import {resolvePlaylistProbeLimit} from '@shared/networkPacing.js'
import type {DownloadProfile, DownloadProfileRef} from '@shared/types.js'
import {profilePickerOptions} from './profilePickerOptions.js'
import {PlaylistProbeLimitSelector} from './PlaylistProbeLimitSelector.js'
import {PlaylistScopeControl} from './PlaylistScopeControl.js'
import {PlaylistSortControl} from './PlaylistSortControl.js'
import {collectionKindForWizardUrls} from '../../store/wizard/collectionKind.js'
import {PlaylistProbeLoading} from './PlaylistProbeLoading.js'
import {PlaylistSelectionToolbar} from './PlaylistSelectionToolbar.js'
import {PlaylistFolderScanStatus, PlaylistFolderSyncNotices} from './PlaylistFolderSyncNotices.js'
import {PlaylistItemsList} from './PlaylistItemsList.js'
import {usePlaylistFolderSync} from './usePlaylistFolderSync.js'
import {usePlaylistDeleteShortcut} from './usePlaylistDeleteShortcut.js'
import {usePlaylistItemsView} from './usePlaylistItemsView.js'
import {cn} from '@renderer/lib/utils.js'

const PLAYLIST_PROBE_SKELETON_ROWS = [
	{id: 'first', width: 'w-8/12', metaWide: false},
	{id: 'second', width: 'w-10/12', metaWide: true},
	{id: 'third', width: 'w-7/12', metaWide: false},
	{id: 'fourth', width: 'w-9/12', metaWide: false},
	{id: 'fifth', width: 'w-6/12', metaWide: true},
	{id: 'sixth', width: 'w-11/12', metaWide: false},
	{id: 'seventh', width: 'w-8/12', metaWide: false},
	{id: 'eighth', width: 'w-7/12', metaWide: true},
	{id: 'ninth', width: 'w-10/12', metaWide: false},
	{id: 'tenth', width: 'w-6/12', metaWide: false}
] as const

function PlaylistProbeSkeletonRows({showThumbnail}: {showThumbnail: boolean}): ReactNode {
	return (
		<div className="min-h-[12rem] flex-1 overflow-hidden rounded-xl border border-border bg-secondary/40" data-testid="playlist-probe-loading-list" aria-hidden>
			{PLAYLIST_PROBE_SKELETON_ROWS.map(row => (
				<div key={row.id} className="flex h-14 items-center gap-2.5 border-b border-border/45 px-3 py-2 last:border-b-0" data-testid="playlist-probe-skeleton-row">
					<div className="thumb-shimmer size-4 shrink-0 rounded-sm opacity-75" />
					{showThumbnail ? <div className="thumb-shimmer h-8 w-[56px] shrink-0 rounded-md opacity-75" /> : null}
					<div className="min-w-0 flex-1 space-y-1.5">
						<div className={`thumb-shimmer h-2.5 rounded-full ${row.width}`} />
						<div className="thumb-shimmer h-2 w-32 rounded-full opacity-65" />
					</div>
					<div className={`thumb-shimmer h-3 shrink-0 rounded-full opacity-55 ${row.metaWide ? 'w-14' : 'w-10'}`} />
				</div>
			))}
		</div>
	)
}

const PLAYLIST_COPY_KEYS = {heading: 'wizard.playlist.heading', loadingItems: 'wizard.playlist.loadingItems', probeLimitAlertTitle: 'wizard.playlist.probeLimitAlertTitle', syncNoneDesc: 'wizard.playlist.syncNoneDesc'} as const
const GENERIC_COLLECTION_COPY_KEYS = {heading: 'wizard.playlist.headingGeneric', loadingItems: 'wizard.playlist.loadingItemsGeneric', probeLimitAlertTitle: 'wizard.playlist.probeLimitAlertTitleGeneric', syncNoneDesc: 'wizard.playlist.syncNoneDescGeneric'} as const

type PlaylistCopyKeys = typeof PLAYLIST_COPY_KEYS | typeof GENERIC_COLLECTION_COPY_KEYS

function playlistCopyKeys(wizardMode: string, wizardUrl: string, wizardWebpageUrl: string): PlaylistCopyKeys {
	const collectionKind = wizardMode === 'playlist' ? collectionKindForWizardUrls(wizardUrl, wizardWebpageUrl) : null
	return collectionKind === 'channel' || collectionKind === 'search' ? GENERIC_COLLECTION_COPY_KEYS : PLAYLIST_COPY_KEYS
}

function PlaylistItemsHeading({isBulk, copyKeys, selectedCount, totalCount}: {isBulk: boolean; copyKeys: PlaylistCopyKeys; selectedCount: number; totalCount: number}): ReactNode {
	const {t} = useTranslation()
	const playlistTitle = useAppStore(s => s.playlistTitle)
	return (
		<div className="flex flex-wrap items-center justify-between gap-2">
			<h2 className="outside-text m-0 min-w-0 flex-1 truncate text-title font-extrabold tracking-tight">{isBulk ? t('wizard.playlist.bulkHeading') : playlistTitle || t(copyKeys.heading)}</h2>
			<Badge variant="outline" className="shrink-0 rounded-full border-accent-border bg-accent px-2.5 py-0.5 text-caption font-bold text-selected-foreground tabular-nums">
				{t('wizard.playlist.selectedTotalTag', {selected: selectedCount, total: totalCount})}
			</Badge>
		</div>
	)
}

function PlaylistCollectionNotices({busy, playlistLimit, copyKeys, extraScopeActions}: {busy: boolean; playlistLimit: number; copyKeys: PlaylistCopyKeys; extraScopeActions?: ReactNode}): ReactNode {
	const {t} = useTranslation()
	const playlistScopeError = useAppStore(s => s.playlistScopeError)
	const playlistLikelyCapped = useAppStore(s => s.playlistLikelyCapped)
	const playlistLoadedLimit = useAppStore(s => s.playlistLoadedLimit)
	const reloadPlaylistWithScope = useAppStore(s => s.reloadPlaylistWithScope)
	const retryFormatProbe = useAppStore(s => s.retryFormatProbe)
	return (
		<>
			<PlaylistScopeControl applyLabel={t('wizard.url.playlistScope.applyReload')} pendingLabel={t('wizard.url.playlistScope.reloading')} disabled={busy} onApplyScope={reloadPlaylistWithScope} extraActions={extraScopeActions} />

			{playlistScopeError ? (
				<Alert variant="warning" data-testid="playlist-scope-error">
					<Info />
					<AlertTitle>{t(playlistScopeError.kind === 'no-match' ? 'wizard.url.playlistScope.emptyTitle' : 'wizard.url.playlistScope.failedTitle')}</AlertTitle>
					<AlertDescription>
						{playlistScopeError.kind === 'failed' && playlistScopeError.message ? <p>{playlistScopeError.message}</p> : null}
						<p>{t('wizard.url.playlistScope.listKept')}</p>
					</AlertDescription>
				</Alert>
			) : null}

			{!busy && playlistLikelyCapped && (
				<Alert variant="warning" data-testid="playlist-probe-limit-alert">
					<Info />
					<AlertTitle>{t(copyKeys.probeLimitAlertTitle)}</AlertTitle>
					<AlertDescription>{t('wizard.playlist.probeLimitAlertDesc', {count: playlistLoadedLimit ?? playlistLimit})}</AlertDescription>
					<div className="col-start-2 mt-2">
						<PlaylistProbeLimitSelector testId="playlist-alert-probe-limit" showCurrent={false} {...(playlistLoadedLimit === null ? {} : {loadedLimit: playlistLoadedLimit})} onLimitChanged={() => retryFormatProbe()} className="w-40" />
					</div>
				</Alert>
			)}
		</>
	)
}

function BulkCappedNotice({playlistLimit}: {playlistLimit: number}): ReactNode {
	const {t} = useTranslation()
	const cappedLists = useAppStore(s => s.bulkCappedLists)
	if (cappedLists.length === 0) return null
	const count = cappedLists.length
	return (
		<Alert variant="warning" data-testid="bulk-capped-alert">
			<Info />
			<AlertTitle>{t('wizard.playlist.bulkCappedTitle', {count, title: cappedLists[0]?.title || cappedLists[0]?.url, limit: playlistLimit})}</AlertTitle>
			<AlertDescription>{t('wizard.playlist.bulkCappedDesc', {count})}</AlertDescription>
		</Alert>
	)
}

function BulkMetadataProgress(): ReactNode {
	const {t} = useTranslation()
	const bulkMetadataStatus = useAppStore(s => s.bulkMetadataStatus)
	const bulkMetadataCompleted = useAppStore(s => s.bulkMetadataCompleted)
	const bulkMetadataTotal = useAppStore(s => s.bulkMetadataTotal)
	if (bulkMetadataStatus !== 'resolving') return null
	return (
		<>
			<p className="flex items-center gap-1.5 text-xs text-muted-foreground" data-testid="bulk-metadata-status">
				<span className="h-3 w-3 rounded-full border-2 border-current/20 border-t-current animate-spin" aria-hidden />
				{t('wizard.playlist.bulkMetadataResolving', {done: bulkMetadataCompleted, total: bulkMetadataTotal})}
			</p>
			<p className="text-xs text-muted-foreground" data-testid="bulk-metadata-optional">
				{t('wizard.playlist.bulkMetadataOptional')}
			</p>
		</>
	)
}

function PlaylistItemsEmpty(): ReactNode {
	const {t} = useTranslation()
	return (
		<Empty variant="stage" className="flex-1 py-10" data-testid="playlist-items-empty">
			<EmptyHeader>
				<EmptyTitle>{t('wizard.playlist.allRemovedTitle')}</EmptyTitle>
				<EmptyDescription>{t('wizard.playlist.allRemovedDescription')}</EmptyDescription>
			</EmptyHeader>
		</Empty>
	)
}

function PlaylistSearchEmpty({onClear}: {onClear: () => void}): ReactNode {
	const {t} = useTranslation()
	return (
		<Empty variant="stage" className="flex-1 py-8" data-testid="playlist-search-empty">
			<EmptyHeader>
				<EmptyTitle>{t('wizard.playlist.searchEmptyTitle')}</EmptyTitle>
				<EmptyDescription>{t('wizard.playlist.searchEmptyDesc')}</EmptyDescription>
			</EmptyHeader>
			<Button type="button" variant="outline" size="sm" onClick={onClear}>
				{t('wizard.playlist.searchClear')}
			</Button>
		</Empty>
	)
}

export function StepPlaylistItems(): ReactNode {
	const {t} = useTranslation()
	const {
		playlistItems,
		selectedPlaylistItemIds,
		removedPlaylistItemIds,
		playlistProbeLoading,
		playlistProbeProgress,
		playlistScopeReloading,
		bulkMetadataStatus,
		bulkMetadataById,
		playlistSortMode,
		setPlaylistSortMode,
		syncedDownloadedIds,
		setPlaylistItemSelected,
		removePlaylistItems,
		wizardUrl,
		wizardWebpageUrl,
		settings,
		wizardMode,
		playlistProfileAssignments,
		assignPlaylistProfile,
		resetPlaylistProfile,
		back,
		confirmPlaylistSelection,
		commitInlineProfiles,
		enterMultiProfileMode,
		multiProfileMode,
		applyInlineProfiles
	} = useAppStore(
		useShallow(state => ({
			playlistItems: state.playlistItems,
			selectedPlaylistItemIds: state.selectedPlaylistItemIds,
			removedPlaylistItemIds: state.removedPlaylistItemIds,
			playlistProbeLoading: state.playlistProbeLoading,
			playlistProbeProgress: state.playlistProbeProgress,
			playlistScopeReloading: state.playlistScopeReloading,
			bulkMetadataStatus: state.bulkMetadataStatus,
			bulkMetadataById: state.bulkMetadataById,
			playlistSortMode: state.playlistSortMode,
			setPlaylistSortMode: state.setPlaylistSortMode,
			syncedDownloadedIds: state.syncedDownloadedIds,
			setPlaylistItemSelected: state.setPlaylistItemSelected,
			removePlaylistItems: state.removePlaylistItems,
			wizardUrl: state.wizardUrl,
			wizardWebpageUrl: state.wizardWebpageUrl,
			settings: state.settings,
			wizardMode: state.wizardMode,
			playlistProfileAssignments: state.playlistProfileAssignments,
			assignPlaylistProfile: state.assignPlaylistProfile,
			resetPlaylistProfile: state.resetPlaylistProfile,
			back: state.back,
			confirmPlaylistSelection: state.confirmPlaylistSelection,
			commitInlineProfiles: state.commitInlineProfiles,
			enterMultiProfileMode: state.enterMultiProfileMode,
			multiProfileMode: state.multiProfileMode,
			applyInlineProfiles: state.applyInlineProfiles
		}))
	)

	const [searchQuery, setSearchQuery] = useState('')
	const [inlineProfileMode, setInlineProfileMode] = useState(() => multiProfileMode && Object.keys(playlistProfileAssignments).length > 0)

	const isBulk = wizardMode === 'bulk'
	const folderSync = usePlaylistFolderSync()
	const view = usePlaylistItemsView({playlistItems, removedPlaylistItemIds, selectedPlaylistItemIds, syncedDownloadedIds, playlistSortMode, bulkMetadataStatus, isBulk, searchQuery})
	usePlaylistDeleteShortcut(view.visibleSelectedIds, handleRemove)

	const profilesPrefs = settings?.profiles
	const canOfferMultiProfile = enabledDownloadProfiles(profilesPrefs).length >= 2
	const allProfiles = useMemo(() => allDownloadProfiles(profilesPrefs), [profilesPrefs])
	const inlineOptions = useMemo(() => profilePickerOptions(profilesPrefs, {current: null}), [profilesPrefs])
	const assignedProfileById = useMemo(() => {
		const map = new Map<string, DownloadProfile | null>()
		for (const [id, ref] of Object.entries(playlistProfileAssignments)) {
			const resolved = resolveChosenDownloadProfile(ref, profilesPrefs).profile
			map.set(id, allProfiles.find(p => p.id === resolved.id) ?? resolved)
		}
		return map
	}, [allProfiles, playlistProfileAssignments, profilesPrefs])

	function handleInlineAssign(entryId: string, ref: DownloadProfileRef | null): void {
		if (!ref) resetPlaylistProfile([entryId])
		else assignPlaylistProfile([entryId], ref)
		applyInlineProfiles(inlineProfileMode)
	}

	function toggleInlineProfiles(): void {
		setInlineProfileMode(!inlineProfileMode)
		applyInlineProfiles(!inlineProfileMode)
	}

	// A removed video takes its own profile with it.
	function handleRemove(ids: string[]): void {
		removePlaylistItems(ids)
		if (inlineProfileMode) applyInlineProfiles(true)
	}

	const playlistLimit = resolvePlaylistProbeLimit(settings?.common)
	const playlistBusy = playlistProbeLoading || playlistScopeReloading
	const copyKeys = playlistCopyKeys(wizardMode, wizardUrl, wizardWebpageUrl)
	const canContinue = selectedPlaylistItemIds.length > 0 && !playlistBusy && !view.allRemoved
	const hasInlineOverrides = inlineProfileMode && Object.keys(playlistProfileAssignments).length > 0
	const unremovedCount = playlistItems.length - removedPlaylistItemIds.length
	const canSortByDuration = useMemo(() => playlistItems.some(entry => entry.isContainer !== true && entry.duration !== undefined), [playlistItems])

	const inlineToggleBtn = canOfferMultiProfile ? (
		<Button type="button" size="xs" variant="outline" aria-pressed={inlineProfileMode} onClick={toggleInlineProfiles} disabled={playlistBusy} className={cn(inlineProfileMode && 'border-accent-border bg-accent text-selected-foreground')} data-testid="toggle-inline-profiles">
			<Layers className="size-3" aria-hidden />
			<span>{t('wizard.playlist.inlineProfilesToggle')}</span>
		</Button>
	) : null

	return (
		<div className="wizard-step wizard-step-column flex flex-col gap-3" data-testid="step-playlist-items">
			<div className="flex min-h-0 flex-1 flex-col gap-3 pb-4">
				<Card className="flex min-h-0 flex-1 flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-none ring-0 sm:p-5">
					<PlaylistItemsHeading isBulk={isBulk} copyKeys={copyKeys} selectedCount={selectedPlaylistItemIds.length} totalCount={Math.max(0, unremovedCount)} />

					{isBulk ? (
						<>
							<BulkCappedNotice playlistLimit={playlistLimit} />
							{inlineToggleBtn ? <div className="flex justify-end">{inlineToggleBtn}</div> : null}
						</>
					) : (
						<PlaylistCollectionNotices busy={playlistBusy} playlistLimit={playlistLimit} copyKeys={copyKeys} extraScopeActions={inlineToggleBtn} />
					)}

					{playlistBusy ? <PlaylistProbeLoading loadingLabel={t(copyKeys.loadingItems)} progress={playlistProbeProgress} limit={playlistLimit} /> : null}

					<PlaylistSelectionToolbar busy={playlistBusy} searchQuery={searchQuery} shownIds={searchQuery.trim() ? view.visibleItems.map(entry => entry.id) : undefined} onSearchChange={setSearchQuery} />

					<PlaylistSortControl value={playlistSortMode} onChange={setPlaylistSortMode} canSortByUpload={view.canSortByUpload} canSortByDuration={canSortByDuration} isFetching={view.sortFetching} disabled={playlistBusy} hideUploadModes={isBulk} />

					{!isBulk ? <PlaylistFolderScanStatus sync={folderSync} /> : null}
					{!isBulk ? <PlaylistFolderSyncNotices sync={folderSync} noneDescKey={copyKeys.syncNoneDesc} /> : null}

					<BulkMetadataProgress />

					{view.nestedPlaylistCount > 0 && (
						<Alert variant="info" data-testid="nested-playlist-hint">
							<Info />
							<AlertDescription>{t('wizard.playlist.nestedPlaylistHint', {count: view.nestedPlaylistCount})}</AlertDescription>
						</Alert>
					)}

					{playlistBusy ? (
						<PlaylistProbeSkeletonRows showThumbnail={playlistItems.length === 0 || view.hasAnyThumbnail} />
					) : view.allRemoved ? (
						<PlaylistItemsEmpty />
					) : view.searchFilteredEmpty ? (
						<PlaylistSearchEmpty onClear={() => setSearchQuery('')} />
					) : (
						<PlaylistItemsList
							visibleItems={view.visibleItems}
							visibleSelectedIds={view.visibleSelectedIds}
							selectedIdSet={view.selectedIdSet}
							syncedIdSet={view.syncedIdSet}
							bulkMetadataById={bulkMetadataById}
							isBulk={isBulk}
							hasAnyThumbnail={view.hasAnyThumbnail}
							onSelectedChange={setPlaylistItemSelected}
							onRemove={handleRemove}
							inlineProfileMode={inlineProfileMode}
							assignedProfileById={assignedProfileById}
							profileOptions={inlineOptions}
							onAssignProfile={handleInlineAssign}
						/>
					)}

					{selectedPlaylistItemIds.length === 0 && !view.allRemoved && !playlistBusy ? <p className="text-xs text-destructive">{t('wizard.playlist.noSelection')}</p> : null}
				</Card>
			</div>

			<WizardStepFooterActions onBack={back} onContinue={() => (hasInlineOverrides ? commitInlineProfiles() : void confirmPlaylistSelection())} continueDisabled={!canContinue} showSkipToSave={!hasInlineOverrides}>
				{canOfferMultiProfile ? (
					<Tooltip>
						<TooltipTrigger
							render={props => (
								<Button {...props} type="button" variant="outline" size="sm" disabled={!canContinue} onClick={enterMultiProfileMode} data-testid="enter-multi-profile">
									<Layers size={14} aria-hidden />
									<span>{t('wizard.playlist.multiProfileEntry')}</span>
								</Button>
							)}
						/>
						<TooltipContent>{t('wizard.playlist.multiProfileEntryTooltip')}</TooltipContent>
					</Tooltip>
				) : null}
			</WizardStepFooterActions>
		</div>
	)
}
