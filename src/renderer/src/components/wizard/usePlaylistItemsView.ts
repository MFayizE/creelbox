import {useMemo} from 'react'
import type {PlaylistEntry, PlaylistSortMode} from '@shared/types.js'
import type {BulkMetadataStatus} from '../../store/types.js'
import {filterPlaylistEntries, orderPlaylistEntries} from '../../store/wizard/playlistSort.js'

interface PlaylistItemsViewInput {
	playlistItems: PlaylistEntry[]
	removedPlaylistItemIds: string[]
	selectedPlaylistItemIds: string[]
	syncedDownloadedIds: string[]
	playlistSortMode: PlaylistSortMode
	bulkMetadataStatus: BulkMetadataStatus
	isBulk: boolean
	searchQuery?: string
}

export interface PlaylistItemsView {
	visibleItems: PlaylistEntry[]
	sortFetching: boolean
	canSortByUpload: boolean
	allRemoved: boolean
	nestedPlaylistCount: number
	selectedIdSet: ReadonlySet<string>
	visibleSelectedIds: string[]
	syncedIdSet: ReadonlySet<string>
	hasAnyThumbnail: boolean
	searchFilteredEmpty: boolean
}

// Derived, render-only projections of the playlist step's store slice.
export function usePlaylistItemsView({playlistItems, removedPlaylistItemIds, selectedPlaylistItemIds, syncedDownloadedIds, playlistSortMode, bulkMetadataStatus, isBulk, searchQuery = ''}: PlaylistItemsViewInput): PlaylistItemsView {
	// Removed rows drop out of the rendered list entirely — unlike an
	// unchecked row, which stays visible but excluded from the download.
	const removedSet = useMemo(() => new Set(removedPlaylistItemIds), [removedPlaylistItemIds])
	// Sort is a view concern: ids and playlistIndex stay immutable probe-order
	// identity so selection survives sort changes.
	const sortedUnremoved = useMemo(
		() =>
			orderPlaylistEntries(
				playlistItems.filter(entry => !removedSet.has(entry.id)),
				playlistSortMode,
				isBulk
			),
		[playlistItems, removedSet, isBulk, playlistSortMode]
	)
	const visibleItems = useMemo(() => filterPlaylistEntries(sortedUnremoved, searchQuery), [sortedUnremoved, searchQuery])
	const sortFetching = bulkMetadataStatus === 'resolving'
	const canSortByUpload = useMemo(() => !sortFetching && playlistItems.some(entry => entry.isContainer !== true && entry.timestamp !== undefined), [playlistItems, sortFetching])
	const allRemoved = removedPlaylistItemIds.length > 0 && sortedUnremoved.length === 0
	const searchFilteredEmpty = !allRemoved && sortedUnremoved.length > 0 && visibleItems.length === 0
	const nestedPlaylistCount = useMemo(() => visibleItems.filter(entry => entry.isContainer === true).length, [visibleItems])
	const selectedIdSet = useMemo(() => new Set(selectedPlaylistItemIds), [selectedPlaylistItemIds])
	// What "selected" means for an action on the list: never a row the search hides.
	const visibleSelectedIds = useMemo(() => visibleItems.flatMap(entry => (selectedIdSet.has(entry.id) ? [entry.id] : [])), [visibleItems, selectedIdSet])
	const syncedIdSet = useMemo(() => new Set(syncedDownloadedIds), [syncedDownloadedIds])
	const hasAnyThumbnail = useMemo(() => playlistItems.some(e => !!e.thumbnail), [playlistItems])
	return {visibleItems, sortFetching, canSortByUpload, allRemoved, nestedPlaylistCount, selectedIdSet, visibleSelectedIds, syncedIdSet, hasAnyThumbnail, searchFilteredEmpty}
}
