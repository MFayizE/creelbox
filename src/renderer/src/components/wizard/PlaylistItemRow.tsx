import {useId, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import type {VirtualItem} from '@tanstack/react-virtual'
import {Trash2} from 'lucide-react'
import type {DownloadProfile, DownloadProfileRef, PlaylistEntry} from '@shared/types.js'
import type {BulkMetadataItemStatus} from '../../store/types.js'
import {Badge} from '../ui/badge.js'
import {cn} from '@renderer/lib/utils.js'
import {Checkbox} from '../ui/checkbox.js'
import {Label} from '../ui/label.js'
import {ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger} from '../ui/context-menu.js'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from '../ui/select.js'
import {formatEntryDuration} from '@renderer/lib/formatDuration.js'
import {profileDisplayName} from '@renderer/lib/profileName.js'
import type {ProfilePickerOption} from './profilePickerOptions.js'

const BATCH_DEFAULT_OPTION = '__batch_default__'

const BULK_ROW_STATUS_KEYS = {pending: 'wizard.playlist.bulkRowWaiting', resolving: 'wizard.playlist.bulkRowResolving', failed: 'wizard.playlist.bulkRowFailed'} as const satisfies Record<Exclude<BulkMetadataItemStatus, 'done'>, string>

type BulkRowStatusKey = (typeof BULK_ROW_STATUS_KEYS)[keyof typeof BULK_ROW_STATUS_KEYS]

function bulkRowStatusKeyFor(status: BulkMetadataItemStatus | undefined): BulkRowStatusKey | null {
	if (status === undefined || status === 'done') return null
	return BULK_ROW_STATUS_KEYS[status]
}

interface PlaylistItemRowProps {
	entry: PlaylistEntry
	virtualRow: VirtualItem
	measureElement: (node: Element | null) => void
	checked: boolean
	isAlreadyDownloaded: boolean
	bulkRowStatus: BulkMetadataItemStatus | undefined
	removalTargets: string[]
	isBulk: boolean
	hasAnyThumbnail: boolean
	onSelectedChange: (id: string, selected: boolean) => void
	onRemove: (ids: string[]) => void
	inlineProfileMode?: boolean
	assignedProfile?: DownloadProfile | null
	profileOptions?: readonly ProfilePickerOption[]
	onAssignProfile?: (entryId: string, ref: DownloadProfileRef | null) => void
}

function PlaylistItemThumbnail({thumbnail}: {thumbnail: string | undefined}): ReactNode {
	const {t} = useTranslation()
	if (!thumbnail) return <div className="h-7 w-11 shrink-0 rounded-md border border-border bg-muted sm:h-[34px] sm:w-[58px]" />
	return <img src={thumbnail} alt={t('wizard.playlist.thumbnailAlt')} referrerPolicy="no-referrer" className="h-7 w-11 shrink-0 rounded-md border border-border object-cover sm:h-[34px] sm:w-[58px]" loading="lazy" />
}

function PlaylistItemSubline({entry, isBulk, bulkRowStatus}: {entry: PlaylistEntry; isBulk: boolean; bulkRowStatus: BulkMetadataItemStatus | undefined}): ReactNode {
	const {t} = useTranslation()
	const bulkRowStatusKey = bulkRowStatusKeyFor(bulkRowStatus)
	if (isBulk) {
		return (
			<span className="outside-text block truncate font-mono text-caption text-muted-foreground" data-testid={`bulk-row-url-${entry.id}`}>
				{bulkRowStatusKey ? <span className="font-sans">{t(bulkRowStatusKey)} · </span> : null}
				{entry.url}
			</span>
		)
	}
	if (!bulkRowStatusKey) return null
	return (
		<span className="flex items-center gap-1.5 truncate text-caption text-muted-foreground" data-testid={`playlist-row-status-${entry.id}`}>
			{bulkRowStatus === 'resolving' ? <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-current/20 border-t-current animate-spin" aria-hidden /> : null}
			{t(bulkRowStatusKey)}
		</span>
	)
}

export function PlaylistItemRow({entry, virtualRow, measureElement, checked, isAlreadyDownloaded, bulkRowStatus, removalTargets, isBulk, hasAnyThumbnail, onSelectedChange, onRemove, inlineProfileMode = false, assignedProfile = null, profileOptions = [], onAssignProfile}: PlaylistItemRowProps): ReactNode {
	const {t} = useTranslation()
	const checkboxId = useId()
	const isPlaylistRow = entry.isContainer === true
	const currentSelectValue = assignedProfile ? assignedProfile.id : BATCH_DEFAULT_OPTION
	const batchDefaultLabel = t('wizard.playlist.inlineBatchDefault')

	return (
		<div ref={measureElement} data-index={virtualRow.index} style={{position: 'absolute', top: virtualRow.start, insetInlineStart: 0, insetInlineEnd: 0}} className="pb-1.5">
			<ContextMenu>
				<ContextMenuTrigger
					render={
						<div
							data-index={virtualRow.index}
							data-testid={`playlist-item-row-${entry.id}`}
							className={cn('flex items-center gap-2.5 rounded-xl border px-2.5 py-2 transition-colors', isPlaylistRow ? 'cursor-default border-border bg-secondary/50 opacity-80' : checked ? 'border-accent-border bg-accent/55' : 'border-border bg-secondary hover:border-border-strong')}
						>
							<Checkbox id={checkboxId} checked={checked} disabled={isPlaylistRow} aria-label={entry.title} onCheckedChange={v => onSelectedChange(entry.id, !!v)} onClick={e => e.stopPropagation()} />
							<Label htmlFor={checkboxId} className={cn('flex min-w-0 flex-1 items-center gap-2.5', isPlaylistRow ? 'cursor-default' : 'cursor-pointer')}>
								<span className="w-5 shrink-0 text-end text-deck-micro font-medium text-subtle-foreground tabular-nums">{entry.playlistIndex}</span>
								{hasAnyThumbnail ? <PlaylistItemThumbnail thumbnail={entry.thumbnail} /> : null}
								<span className="min-w-0 flex-1">
									<span className="outside-text block truncate text-deck-action font-semibold text-foreground" data-testid="playlist-item-title">
										{entry.title}
									</span>
									<PlaylistItemSubline entry={entry} isBulk={isBulk} bulkRowStatus={bulkRowStatus} />
								</span>
							</Label>
							{isPlaylistRow && (
								<Badge variant="secondary" size="sm" className="shrink-0 text-muted-foreground">
									{t('wizard.playlist.nestedPlaylistBadge')}
								</Badge>
							)}
							{isAlreadyDownloaded && (
								<Badge variant="secondary" size="sm" className="shrink-0 text-muted-foreground">
									{t('wizard.playlist.alreadyDownloaded')}
								</Badge>
							)}
							{inlineProfileMode && !isPlaylistRow && onAssignProfile ? (
								<div className="shrink-0">
									<Select
										value={currentSelectValue}
										onValueChange={val => {
											if (!val || val === BATCH_DEFAULT_OPTION) {
												onAssignProfile(entry.id, null)
												return
											}
											const chosen = profileOptions.find(option => option.profile.id === val)
											if (chosen) onAssignProfile(entry.id, chosen.ref)
										}}
									>
										<SelectTrigger size="sm" onClick={e => e.stopPropagation()} onKeyDown={e => e.stopPropagation()} className={cn('h-7 max-w-36 border-accent-border bg-card text-xs font-semibold', assignedProfile ? 'text-selected-foreground' : 'text-muted-foreground')} data-testid={`inline-profile-${entry.id}`}>
											<SelectValue>{assignedProfile ? profileDisplayName(assignedProfile) : batchDefaultLabel}</SelectValue>
										</SelectTrigger>
										<SelectContent align="end">
											<SelectItem value={BATCH_DEFAULT_OPTION}>{batchDefaultLabel}</SelectItem>
											{profileOptions.map(option => (
												<SelectItem key={option.profile.id} value={option.profile.id}>
													{profileDisplayName(option.profile)}
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>
							) : null}
							<span className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatEntryDuration(entry.duration, t('wizard.playlist.durationUnknown'))}</span>
						</div>
					}
				/>
				<ContextMenuContent className="min-w-48">
					<ContextMenuItem variant="destructive" onClick={() => onRemove(removalTargets)}>
						<Trash2 size={14} aria-hidden />
						{t('wizard.playlist.removeFromListCount', {count: removalTargets.length})}
					</ContextMenuItem>
				</ContextMenuContent>
			</ContextMenu>
		</div>
	)
}
