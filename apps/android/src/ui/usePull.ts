import {useCallback, useRef, useState, type RefObject} from 'react'
import type {AppError, LocalizedError, PlaylistEntry, PlaylistProbeResult, QueueItem} from '@shared/types.js'
import type {SourceItem} from '@shared/sourceItem.js'
import {triggerLightHaptic} from '../bridge/capacitorRuntime.js'
import {buildQueueItemForUrl, createUuid} from './androidQueueBuilders.js'
import {probeFailure} from './errorGuidance.js'
import {isMixedVideoAndPlaylistUrl, isPurePlaylistUrl, remainingUrlText, stripPlaylistParam} from './playlistUtils.js'
import {ALREADY_IN_LIST, pullMessage} from './pullMessage.js'
import type {AndroidProfileSummary} from './PullScreen.js'

/** A video that a link was already read to be. */
export interface PullEntry {
	url: string
	title: string
	thumbnail: string
	playlistTitle?: string
	playlistIndex?: number
	playlistCount?: number
	sourceItem?: SourceItem
}

export interface PullOptions {
	/** Interactive chooses a format of its own. Without it the active profile counts. */
	tier?: string
	audioOnly?: boolean
	opt?: 'best' | 'tv'
	subtitleLangs?: string[]
	title?: string
	switchToDownloads?: boolean
	singleVideoOnly?: boolean
	/** What the links hold, if that is known: nothing is read again. */
	entries?: readonly PullEntry[]
}

export type Pull = (urls: readonly string[], options?: PullOptions) => Promise<void>

/** A pull that stopped at a playlist it could not read. */
export interface PullFailure {
	url: string
	error: LocalizedError
	retry: () => void
}

interface PullInput {
	profile: AndroidProfileSummary
	saveFolderLabel: string
	urlTextRef: RefObject<string>
	setUrlText: (text: string) => void
	showToast: (msg: string) => void
	showWarning: (msg: string) => void
	hideToast: () => void
	/** The link can mean one video or a whole playlist. */
	askAboutLink: (url: string) => void
	goToDownloads: () => void
}

/** The chosen videos of a playlist, with the place that each has in it. */
export function entriesOf(playlist: PlaylistProbeResult, chosen: readonly PlaylistEntry[] = playlist.entries): PullEntry[] {
	return chosen.map((entry, at) => ({url: entry.url, title: entry.title, thumbnail: entry.thumbnail, playlistTitle: playlist.playlistTitle, playlistIndex: entry.playlistIndex ?? at + 1, playlistCount: playlist.entries.length, sourceItem: entry.sourceItem}))
}

/** Puts links into the list of downloads. `pull` stays the same function when the profile changes. */
export function usePull(input: PullInput): {pull: Pull; readingPlaylist: boolean; stopReading: () => void; failure: PullFailure | null; closeFailure: () => void} {
	const inputRef = useRef(input)
	inputRef.current = input
	const [failure, setFailure] = useState<PullFailure | null>(null)
	// The playlist that is being read, one at a time: a second press would queue everything twice.
	const [readingPlaylist, setReadingPlaylist] = useState(false)
	const readingRef = useRef<string | null>(null)

	const setReading = useCallback((ownerKey: string | null) => {
		readingRef.current = ownerKey
		setReadingPlaylist(ownerKey !== null)
	}, [])

	const stopReading = useCallback(() => {
		const ownerKey = readingRef.current
		if (ownerKey === null) return
		setReading(null)
		void window.appApi.downloads.probeCancelOwned(ownerKey)
	}, [setReading])

	const pull = useCallback<Pull>(
		async (urls, options = {}) => {
			const {profile, saveFolderLabel, urlTextRef, setUrlText, showToast, showWarning, hideToast, askAboutLink, goToDownloads} = inputRef.current
			const entries = options.entries ?? []
			if (urls.length === 0 && entries.length === 0) return

			// One time for all rows of a pull: the list is ordered by it.
			const addedAt = new Date().toISOString()
			const rowFor = (entry: PullEntry | {url: string}): QueueItem => buildQueueItemForUrl(entry.url, profile, saveFolderLabel, {...options, ...entry, addedAt})
			// Nothing was queued. The link stays in the field, and an error on the screen until it is read.
			const tellRefusal = (error: AppError): void => (error.code === 'conflict' ? showToast(ALREADY_IN_LIST) : showWarning(error.message))

			const queue = async (items: readonly QueueItem[], failed: readonly {url: string; error: LocalizedError}[]): Promise<void> => {
				const failedUrls = failed.map(({url}) => url)
				const tellFailure = (): void => setFailure({...failed[0], retry: () => void pull(failedUrls, options)})
				if (items.length === 0) {
					if (failed.length === 0) return
					hideToast()
					tellFailure()
					return
				}
				const res = await window.appApi.queue.cmd.add([...items])
				if (!res.ok) {
					tellRefusal(res.error)
					return
				}
				showToast(pullMessage({items, alreadyInList: res.data.skippedAlreadyQueued, failed: failed.length, profileName: options.tier === undefined ? profile.name : null}))
				setUrlText(failed.length > 0 ? failedUrls.join('\n') : remainingUrlText(urlTextRef.current, urls))
				if (failed.length > 0) tellFailure()
				else if (options.switchToDownloads !== false) goToDownloads()
				void triggerLightHaptic()
			}

			if (entries.length > 0) {
				await queue(entries.map(rowFor), [])
				return
			}

			// A link such as watch?v=…&list=…: only the user knows which of the two is meant.
			if (!options.singleVideoOnly && urls.length === 1 && isMixedVideoAndPlaylistUrl(urls[0])) {
				askAboutLink(urls[0])
				return
			}

			const isPlaylistToRead = (url: string): boolean => !options.singleVideoOnly && isPurePlaylistUrl(url)
			const ownerKey = `pull-${createUuid()}`
			if (urls.some(isPlaylistToRead)) {
				if (readingRef.current !== null) {
					showToast('Creelbox is still reading another playlist')
					return
				}
				setReading(ownerKey)
				if (options.switchToDownloads === false) showToast('Reading the playlist…')
			}

			const items: QueueItem[] = []
			const failed: {url: string; error: LocalizedError}[] = []
			for (const url of urls) {
				if (isPlaylistToRead(url)) {
					const read = await window.appApi.downloads.probe({url, playlistMode: 'playlist', ownerKey})
					// Stopped by the user: nothing is queued, and the links stay in the field.
					if (readingRef.current !== ownerKey) return
					if (!read.ok) {
						const error = probeFailure(read.error)
						if (error) failed.push({url, error})
						continue
					}
					if (read.data.kind === 'playlist' && read.data.entries.length > 0) {
						items.push(...entriesOf(read.data).map(rowFor))
						continue
					}
				}
				items.push(rowFor({url: options.singleVideoOnly && isMixedVideoAndPlaylistUrl(url) ? stripPlaylistParam(url) : url}))
			}
			if (readingRef.current === ownerKey) setReading(null)
			await queue(items, failed)
		},
		[setReading]
	)

	const closeFailure = useCallback(() => setFailure(null), [])
	return {pull, readingPlaylist, stopReading, failure, closeFailure}
}
