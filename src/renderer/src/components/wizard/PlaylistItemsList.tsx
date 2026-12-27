import {useRef, type ReactNode} from 'react'
import {useVirtualizer} from '@tanstack/react-virtual'
import type {DownloadProfile, DownloadProfileRef, PlaylistEntry} from '@shared/types.js'
import type {BulkMetadataItemStatus} from '../../store/types.js'
import type {ProfilePickerOption} from './profilePickerOptions.js'
import {PlaylistItemRow} from './PlaylistItemRow.js'

interface PlaylistItemsListProps {
	visibleItems: PlaylistEntry[]
	visibleSelectedIds: string[]
	selectedIdSet: ReadonlySet<string>
	syncedIdSet: ReadonlySet<string>
	bulkMetadataById: Record<string, BulkMetadataItemStatus>
	isBulk: boolean
	hasAnyThumbnail: boolean
	onSelectedChange: (id: string, selected: boolean) => void
	onRemove: (ids: string[]) => void
	inlineProfileMode?: boolean
	assignedProfileById?: ReadonlyMap<string, DownloadProfile | null>
	profileOptions?: readonly ProfilePickerOption[]
	onAssignProfile?: (entryId: string, ref: DownloadProfileRef | null) => void
}

export function PlaylistItemsList({visibleItems, visibleSelectedIds, selectedIdSet, syncedIdSet, bulkMetadataById, isBulk, hasAnyThumbnail, onSelectedChange, onRemove, inlineProfileMode = false, assignedProfileById, profileOptions, onAssignProfile}: PlaylistItemsListProps): ReactNode {
	const parentRef = useRef<HTMLDivElement>(null)
	// oxlint-disable-next-line react-hooks-js/incompatible-library
	const virtualizer = useVirtualizer({count: visibleItems.length, getScrollElement: () => parentRef.current, estimateSize: () => 58, overscan: 5})

	function removalTargets(entryId: string): string[] {
		return selectedIdSet.has(entryId) ? visibleSelectedIds : [entryId]
	}

	return (
		<div ref={parentRef} className="min-h-[12rem] flex-1 overflow-y-auto">
			<div style={{height: virtualizer.getTotalSize(), position: 'relative'}}>
				{virtualizer.getVirtualItems().map(virtualRow => {
					const entry = visibleItems[virtualRow.index]
					return (
						<PlaylistItemRow
							key={entry.id}
							entry={entry}
							virtualRow={virtualRow}
							measureElement={virtualizer.measureElement}
							checked={selectedIdSet.has(entry.id)}
							isAlreadyDownloaded={!!(entry.videoId && syncedIdSet.has(entry.videoId))}
							bulkRowStatus={bulkMetadataById[entry.id]}
							removalTargets={removalTargets(entry.id)}
							isBulk={isBulk}
							hasAnyThumbnail={hasAnyThumbnail}
							onSelectedChange={onSelectedChange}
							onRemove={onRemove}
							inlineProfileMode={inlineProfileMode}
							assignedProfile={assignedProfileById?.get(entry.id) ?? null}
							profileOptions={profileOptions}
							onAssignProfile={onAssignProfile}
						/>
					)
				})}
			</div>
		</div>
	)
}
