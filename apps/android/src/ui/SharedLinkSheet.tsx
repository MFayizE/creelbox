import {useEffect, useState, type ReactNode} from 'react'
import {ListVideo, Loader2} from 'lucide-react'
import type {LocalizedError, ProbeResult} from '@shared/types.js'
import {classifyEngineError, messageOf} from '../bridge/errorClassification.js'
import {BottomSheet} from './BottomSheet.js'
import {probeFailure} from './errorGuidance.js'
import type {RenderError} from './ErrorNotice.js'
import {isLikelyPlaylistUrl, isMixedVideoAndPlaylistUrl, truncationNotice} from './playlistUtils.js'
import type {AndroidProfileSummary} from './PullScreen.js'
import {entriesOf, type Pull} from './usePull.js'

interface SharedLinkSheetProps {
	/** Null while there is nothing to ask. */
	url: string | null
	/** Links that are asked about after this one. */
	waiting: number
	activeProfile: AndroidProfileSummary
	quickProfiles: readonly AndroidProfileSummary[]
	onSelectProfile: (id: string) => void
	onPull: Pull
	onInteractive: (url: string, probe: ProbeResult | null) => void
	renderError: RenderError
	onAnswered: () => void
}

/** What to do with a link from another app, and with one that means a video and a playlist. */
export function SharedLinkSheet({url, waiting, activeProfile, quickProfiles, onSelectProfile, onPull, onInteractive, renderError, onAnswered}: SharedLinkSheetProps): ReactNode {
	const [probe, setProbe] = useState<ProbeResult | null>(null)
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState<LocalizedError | null>(null)
	const [attempt, setAttempt] = useState(0)
	const [scope, setScope] = useState<'playlist' | 'video'>('playlist')

	// A playlist is read while the sheet is open, so that it can say what is in there.
	useEffect(() => {
		setError(null)
		setProbe(null)
		const isPlaylist = url !== null && isLikelyPlaylistUrl(url)
		setLoading(isPlaylist)
		if (url === null) return
		setScope(isPlaylist ? 'playlist' : 'video')
		if (!isPlaylist) return
		let cancelled = false
		const ownerKey = `share-${Date.now()}`
		void window.appApi.downloads
			.probe({url, playlistMode: 'playlist', ownerKey})
			.then(res => {
				if (cancelled) return
				setLoading(false)
				if (res.ok) setProbe(res.data)
				else setError(probeFailure(res.error))
			})
			.catch((reason: unknown) => {
				if (cancelled) return
				setLoading(false)
				setError(classifyEngineError(messageOf(reason)))
			})
		return () => {
			cancelled = true
			void window.appApi.downloads.probeCancelOwned(ownerKey)
		}
	}, [url, attempt])

	const playlist = probe?.kind === 'playlist' ? probe : null
	const cutNotice = playlist && truncationNotice(playlist)
	const likelyPlaylist = url !== null && isLikelyPlaylistUrl(url)

	const customize = (): void => {
		onAnswered()
		if (url !== null) onInteractive(url, probe)
	}
	const pull = (): void => {
		onAnswered()
		if (url === null) return
		if (scope === 'video') void onPull([url], {singleVideoOnly: true})
		else void onPull([url], playlist && playlist.entries.length > 0 ? {entries: entriesOf(playlist)} : {})
	}

	return (
		<BottomSheet
			open={url !== null}
			title={likelyPlaylist ? 'Playlist Link' : 'Shared to Creelbox'}
			onClose={onAnswered}
			footer={
				<>
					<button type="button" className="cb-btn-tonal" style={{flex: 1}} onClick={customize}>
						{likelyPlaylist ? 'Pick videos' : 'Customize'}
					</button>
					<button type="button" className="cb-btn-cta" style={{flex: 1.3}} disabled={loading && scope === 'playlist'} onClick={pull}>
						{loading && scope === 'playlist' ? 'Loading…' : scope === 'playlist' && playlist ? `Pull all ${playlist.entries.length}` : `Pull (${activeProfile.name})`}
					</button>
				</>
			}
		>
			{waiting > 0 ? <div style={{fontSize: '12.5px', fontWeight: 600, color: 'var(--fg-2)'}}>{waiting === 1 ? '1 more link is waiting' : `${waiting} more links are waiting`}</div> : null}
			{url !== null && isMixedVideoAndPlaylistUrl(url) ? (
				<div className="cb-chips">
					<button type="button" aria-pressed={scope === 'playlist'} className={`cb-chip${scope === 'playlist' ? ' active' : ''}`} onClick={() => setScope('playlist')}>
						<ListVideo size={14} aria-hidden />
						<span>{playlist ? `Entire playlist (${playlist.entries.length})` : 'Entire playlist'}</span>
					</button>
					<button type="button" aria-pressed={scope === 'video'} className={`cb-chip${scope === 'video' ? ' active' : ''}`} onClick={() => setScope('video')}>
						<span>This video only</span>
					</button>
				</div>
			) : null}

			{error && scope === 'playlist' ? renderError(error, url, onAnswered, {title: 'Could not read this playlist', onRetry: () => setAttempt(n => n + 1)}) : null}

			{cutNotice !== null ? (
				<div role="status" style={{fontSize: '12px', color: 'var(--acc-fg)', fontWeight: 600}}>
					{cutNotice}
				</div>
			) : null}

			<div className="cb-card" style={{background: 'var(--surf-2)', gap: '6px'}}>
				{loading ? (
					<div style={{display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600, color: 'var(--acc-fg)'}}>
						<Loader2 size={15} style={{animation: 'cb-spin 1s linear infinite'}} aria-hidden />
						<span>Inspecting playlist…</span>
					</div>
				) : playlist ? (
					<div>
						<div style={{fontSize: '14.5px', fontWeight: 700}}>{playlist.playlistTitle}</div>
						<div style={{fontSize: '12.5px', color: 'var(--acc-fg)', fontWeight: 600}}>{playlist.entries.length} videos found · Tap &ldquo;Pick videos&rdquo; to select individual items</div>
					</div>
				) : null}
				<div className="cb-mono" style={{fontSize: '12px', color: 'var(--fg-2)', wordBreak: 'break-all'}}>
					{url}
				</div>
			</div>
			<div className="cb-sec-row">
				<span>Profile</span>
			</div>
			<div className="cb-chips">
				{quickProfiles.map(p => (
					<button key={p.id} type="button" aria-pressed={p.id === activeProfile.id} className={`cb-chip${p.id === activeProfile.id ? ' active' : ''}`} onClick={() => onSelectProfile(p.id)}>
						{p.name}
					</button>
				))}
			</div>
		</BottomSheet>
	)
}
