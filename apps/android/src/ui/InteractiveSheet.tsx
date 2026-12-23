import {useEffect, useMemo, useState, type ReactNode} from 'react'
import {AlertCircle, Check, Download, ListVideo, Loader2, RotateCcw, Search} from 'lucide-react'
import type {SourceItem} from '@shared/sourceItem.js'
import type {PlaylistEntry, ProbeResult} from '@shared/types.js'
import {BottomSheet} from './BottomSheet.js'
import {formatDuration, isLikelyPlaylistUrl, isMixedVideoAndPlaylistUrl, stripPlaylistParam} from './playlistUtils.js'

export interface InteractiveQueueSelection {
	urls: string[]
	entries?: Array<{url: string; title: string; thumbnail: string; playlistTitle?: string; playlistIndex?: number; playlistCount?: number; sourceItem?: SourceItem}>
	tier: string
	audioOnly: boolean
	opt: 'best' | 'tv'
	subtitleLangs: string[]
	sb: 'off' | 'chapters' | 'remove'
}

interface InteractiveSheetProps {
	url: string | null
	initialProbe?: ProbeResult | null
	saveFolderLabel: string
	defaultOpt: 'best' | 'tv'
	defaultTier: string
	defaultAudioOnly: boolean
	defaultSb: 'off' | 'chapters' | 'remove'
	onClose: () => void
	onQueue: (selection: InteractiveQueueSelection) => void
}

export function InteractiveSheet({url, initialProbe, saveFolderLabel, defaultOpt, defaultTier, defaultAudioOnly, defaultSb, onClose, onQueue}: InteractiveSheetProps): ReactNode {
	const [probeLoading, setProbeLoading] = useState(false)
	const [probeError, setProbeError] = useState<string | null>(null)
	const [probeResult, setProbeResult] = useState<ProbeResult | null>(null)
	const [scopeMode, setScopeMode] = useState<'playlist' | 'video'>('playlist')
	const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
	const [filterText, setFilterText] = useState('')
	const [step, setStep] = useState<'videos' | 'format' | 'review'>('format')

	const [opt, setOpt] = useState<'best' | 'tv'>(defaultOpt)
	const [tier, setTier] = useState<string>(defaultTier)
	const [audioOnly, setAudioOnly] = useState(defaultAudioOnly)
	const [subs, setSubs] = useState(false)
	const [sb, setSb] = useState<'off' | 'chapters' | 'remove'>(defaultSb)
	const [probeTick, setProbeTick] = useState(0)

	const isMixed = useMemo(() => (url ? isMixedVideoAndPlaylistUrl(url) : false), [url])

	useEffect(() => {
		if (!url) return
		setOpt(defaultOpt)
		setTier(defaultTier)
		setAudioOnly(defaultAudioOnly)
		setSubs(false)
		setSb(defaultSb)
		setFilterText('')
		setScopeMode(isLikelyPlaylistUrl(url) ? 'playlist' : 'video')
	}, [url, defaultOpt, defaultTier, defaultAudioOnly, defaultSb])

	useEffect(() => {
		if (!url) {
			setProbeResult(null)
			setProbeError(null)
			setProbeLoading(false)
			return
		}

		// Reuse already-probed result (e.g. from Share Sheet) when mode matches
		if (probeTick === 0 && initialProbe && ((scopeMode === 'playlist' && initialProbe.kind === 'playlist') || (scopeMode === 'video' && initialProbe.kind === 'video'))) {
			setProbeResult(initialProbe)
			setProbeError(null)
			setProbeLoading(false)
			if (initialProbe.kind === 'playlist') {
				setSelectedIds(new Set(initialProbe.entries.map(e => e.id)))
				setStep('videos')
			} else {
				setStep('format')
			}
			return
		}

		let cancelled = false
		const ownerKey = `interactive-${Date.now()}`
		setProbeLoading(true)
		setProbeError(null)
		setProbeResult(null)

		const targetUrl = scopeMode === 'video' && isMixedVideoAndPlaylistUrl(url) ? stripPlaylistParam(url) : url
		const playlistMode = scopeMode === 'playlist' && isLikelyPlaylistUrl(url) ? 'playlist' : scopeMode === 'video' ? 'video' : 'auto'

		void window.appApi.downloads
			.probe({url: targetUrl, playlistMode, ownerKey})
			.then(res => {
				if (cancelled) return
				setProbeLoading(false)
				if (res.ok) {
					setProbeResult(res.data)
					if (res.data.kind === 'playlist') {
						setSelectedIds(new Set(res.data.entries.map(e => e.id)))
						setStep('videos')
					} else {
						setStep('format')
					}
				} else {
					const errMsg = res.error.kind === 'ytdlp' ? (res.error.error.raw ?? 'Could not inspect this link.') : res.error.message || 'Could not inspect this link.'
					setProbeError(errMsg)
					setStep('format')
				}
			})
			.catch(err => {
				if (cancelled) return
				setProbeLoading(false)
				setProbeError(err instanceof Error ? err.message : 'Could not inspect this link.')
				setStep('format')
			})

		return () => {
			cancelled = true
			void window.appApi.downloads.probeCancelOwned(ownerKey)
		}
	}, [url, scopeMode, initialProbe, probeTick])

	const playlistEntries: readonly PlaylistEntry[] = probeResult?.kind === 'playlist' ? probeResult.entries : []
	const isPlaylist = probeResult?.kind === 'playlist' && playlistEntries.length > 0

	const filteredEntries = useMemo(() => {
		const q = filterText.trim().toLowerCase()
		if (!q) return playlistEntries
		return playlistEntries.filter(e => e.title.toLowerCase().includes(q) || (e.uploader ?? '').toLowerCase().includes(q))
	}, [playlistEntries, filterText])

	const selectedEntries = useMemo(() => playlistEntries.filter(e => selectedIds.has(e.id)), [playlistEntries, selectedIds])

	const toggleEntry = (id: string) => {
		setSelectedIds(prev => {
			const next = new Set(prev)
			if (next.has(id)) next.delete(id)
			else next.add(id)
			return next
		})
	}

	const handlePrimaryAction = () => {
		if (!url) return
		if (step === 'videos') {
			if (selectedEntries.length === 0) return
			setStep('format')
			return
		}
		if (step === 'format') {
			setStep('review')
			return
		}
		// Queue!
		if (isPlaylist && probeResult?.kind === 'playlist') {
			const chosen = selectedEntries
			if (chosen.length === 0) return
			onQueue({
				urls: chosen.map(e => e.url),
				entries: chosen.map((e, i) => ({url: e.url, title: e.title, thumbnail: e.thumbnail, playlistTitle: probeResult.playlistTitle, playlistIndex: e.playlistIndex ?? i + 1, playlistCount: probeResult.entries.length, sourceItem: e.sourceItem})),
				tier,
				audioOnly,
				opt,
				subtitleLangs: subs ? ['en'] : [],
				sb
			})
		} else {
			const targetUrl = scopeMode === 'video' && isMixedVideoAndPlaylistUrl(url) ? stripPlaylistParam(url) : url
			const singleEntry = probeResult?.kind === 'video' ? [{url: targetUrl, title: probeResult.title, thumbnail: probeResult.thumbnail}] : undefined
			onQueue({urls: [targetUrl], entries: singleEntry, tier, audioOnly, opt, subtitleLangs: subs ? ['en'] : [], sb})
		}
	}

	const handleBack = () => {
		if (step === 'review') setStep('format')
		else if (step === 'format' && isPlaylist) setStep('videos')
	}

	const canGoBack = step === 'review' || (step === 'format' && isPlaylist)
	const primaryDisabled = probeLoading || (step === 'videos' && selectedEntries.length === 0) || (step === 'review' && isPlaylist && selectedEntries.length === 0)

	const primaryLabel = step === 'videos' ? `Format (${selectedEntries.length})` : step === 'format' ? 'Review' : isPlaylist ? `Queue ${selectedEntries.length} ${selectedEntries.length === 1 ? 'Video' : 'Videos'}` : 'Queue Download'

	return (
		<BottomSheet
			open={url !== null}
			title={isPlaylist ? `Playlist (${playlistEntries.length})` : 'Interactive Download'}
			onClose={onClose}
			footer={
				<>
					{canGoBack ? (
						<button type="button" className="cb-btn-tonal" style={{flex: 0.9}} onClick={handleBack}>
							Back
						</button>
					) : null}
					<button type="button" className="cb-btn-cta" style={{flex: 1.4, opacity: primaryDisabled ? 0.55 : 1}} disabled={primaryDisabled} onClick={handlePrimaryAction}>
						{step === 'review' ? <Download size={18} aria-hidden /> : null}
						<span>{primaryLabel}</span>
					</button>
				</>
			}
		>
			{isMixed ? (
				<div className="cb-chips">
					<button type="button" className={`cb-chip${scopeMode === 'playlist' ? ' active' : ''}`} onClick={() => setScopeMode('playlist')}>
						<ListVideo size={14} aria-hidden />
						<span>Entire playlist</span>
					</button>
					<button type="button" className={`cb-chip${scopeMode === 'video' ? ' active' : ''}`} onClick={() => setScopeMode('video')}>
						<span>This video only</span>
					</button>
				</div>
			) : null}

			{probeLoading ? (
				<div className="cb-card" style={{alignItems: 'center', padding: '24px 16px', gap: '10px'}}>
					<Loader2 size={24} style={{color: 'var(--acc-fg)', animation: 'cb-spin 1s linear infinite'}} aria-hidden />
					<strong style={{fontSize: '14.5px'}}>{scopeMode === 'playlist' && url && isLikelyPlaylistUrl(url) ? 'Loading playlist videos…' : 'Inspecting link…'}</strong>
					<div className="cb-mono" style={{fontSize: '11.5px', color: 'var(--fg-3)', wordBreak: 'break-all', textAlign: 'center'}}>
						{url}
					</div>
				</div>
			) : (
				<>
					{probeError ? (
						<div className="cb-banner err" style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
							<div style={{display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700}}>
								<AlertCircle size={15} aria-hidden />
								<span>Could not inspect link</span>
							</div>
							<div style={{fontSize: '12.5px'}}>{probeError}</div>
							<button type="button" className="cb-btn-tonal cb-btn-sm" style={{alignSelf: 'flex-start'}} onClick={() => setProbeTick(t => t + 1)}>
								<RotateCcw size={14} aria-hidden />
								<span>Retry inspect</span>
							</button>
						</div>
					) : null}

					{/* Step navigation pills */}
					<div className="cb-chips">
						{isPlaylist ? (
							<button type="button" className={`cb-chip${step === 'videos' ? ' active' : ''}`} onClick={() => setStep('videos')}>
								1. Videos ({selectedEntries.length}/{playlistEntries.length})
							</button>
						) : null}
						<button type="button" className={`cb-chip${step === 'format' ? ' active' : ''}`} onClick={() => setStep('format')}>
							{isPlaylist ? '2. Format' : '1. Format'}
						</button>
						<button type="button" className={`cb-chip${step === 'review' ? ' active' : ''}`} onClick={() => setStep('review')}>
							{isPlaylist ? '3. Review' : '2. Review'}
						</button>
					</div>

					{/* Step: Playlist Videos Checklist */}
					{step === 'videos' && isPlaylist && probeResult?.kind === 'playlist' ? (
						<>
							<div className="cb-card" style={{padding: '12px 14px', gap: '8px', flexShrink: 0}}>
								<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px'}}>
									<div style={{minWidth: 0}}>
										<div style={{fontSize: '14.5px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{probeResult.playlistTitle}</div>
										<div style={{fontSize: '12px', color: 'var(--fg-2)'}}>
											{selectedEntries.length} of {playlistEntries.length} selected · {probeResult.extractorKey}
										</div>
									</div>
									<div style={{display: 'flex', gap: '6px', flexShrink: 0}}>
										<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => setSelectedIds(new Set(playlistEntries.map(e => e.id)))}>
											All
										</button>
										<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => setSelectedIds(new Set())}>
											None
										</button>
									</div>
								</div>
								{playlistEntries.length > 6 ? (
									<div className="cb-search-wrap">
										<span className="cb-search-ic" aria-hidden>
											<Search size={16} />
										</span>
										<input className="cb-search-inp" type="search" value={filterText} onChange={e => setFilterText(e.target.value)} placeholder="Filter playlist videos…" aria-label="Filter playlist videos" />
									</div>
								) : null}
							</div>

							<div style={{display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '340px', overflowY: 'auto', paddingRight: '2px'}}>
								{filteredEntries.map((entry, idx) => {
									const checked = selectedIds.has(entry.id)
									const dur = formatDuration(entry.duration)
									return (
										<button key={entry.id} type="button" role="checkbox" aria-checked={checked} onClick={() => toggleEntry(entry.id)} className={`cb-pl-row${checked ? ' checked' : ''}`}>
											<span className={`cb-pl-chk${checked ? ' checked' : ''}`}>{checked ? <Check size={13} strokeWidth={3} aria-hidden /> : null}</span>
											{entry.thumbnail ? <img src={entry.thumbnail} alt="" loading="lazy" className="cb-pl-thumb" /> : <span className="cb-pl-thumb cb-pl-thumb-fb">#{entry.playlistIndex ?? idx + 1}</span>}
											<div style={{flex: 1, minWidth: 0}}>
												<div className="cb-pl-title">{entry.title}</div>
												<div className="cb-pl-meta">
													<span>#{entry.playlistIndex ?? idx + 1}</span>
													{entry.uploader ? <span>· {entry.uploader}</span> : null}
													{dur ? <span>· {dur}</span> : null}
												</div>
											</div>
										</button>
									)
								})}
							</div>
						</>
					) : step === 'format' ? (
						<>
							{probeResult?.kind === 'video' ? (
								<div className="cb-card" style={{flexDirection: 'row', alignItems: 'center', gap: '12px', padding: '10px 12px'}}>
									{probeResult.thumbnail ? <img src={probeResult.thumbnail} alt="" style={{width: '68px', height: '42px', borderRadius: '8px', objectFit: 'cover', flexShrink: 0}} /> : null}
									<div style={{flex: 1, minWidth: 0}}>
										<div style={{fontSize: '13.5px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{probeResult.title}</div>
										<div style={{fontSize: '12px', color: 'var(--fg-2)'}}>{[probeResult.uploader, formatDuration(probeResult.duration)].filter(Boolean).join(' · ') || probeResult.extractorKey}</div>
									</div>
								</div>
							) : !isPlaylist ? (
								<div className="cb-mono" style={{fontSize: '12px', color: 'var(--fg-2)', wordBreak: 'break-all'}}>
									{url}
								</div>
							) : null}

							<div className="cb-sec-row">
								<span>Codec</span>
							</div>
							<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px'}}>
								<button type="button" className={`cb-btn-tonal cb-btn-sm${opt === 'best' ? ' on' : ''}`} onClick={() => setOpt('best')}>
									Best (AV1/VP9)
								</button>
								<button type="button" className={`cb-btn-tonal cb-btn-sm${opt === 'tv' ? ' on' : ''}`} onClick={() => setOpt('tv')}>
									Smart TV H.264
								</button>
							</div>

							<div className="cb-sec-row">
								<span>Resolution</span>
							</div>
							<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px'}}>
								{(
									[
										['best', 'Best quality', false],
										['2160', 'Up to 4K', false],
										['1080', 'Up to 1080p', false],
										['720', 'Up to 720p', false],
										['480', 'Up to 480p', false],
										['audio', 'Audio only', true]
									] as const
								).map(([tierVal, label, audio]) => {
									const active = audio ? audioOnly : !audioOnly && tier === tierVal
									return (
										<button
											key={tierVal}
											type="button"
											className={`cb-btn-tonal cb-btn-sm${active ? ' on' : ''}`}
											onClick={() => {
												setAudioOnly(audio)
												if (!audio) setTier(tierVal)
											}}
										>
											{label}
										</button>
									)
								})}
							</div>

							<div className="cb-sec-row">
								<span>SponsorBlock</span>
							</div>
							<div className="cb-chips">
								{(
									[
										['off', 'Off'],
										['chapters', 'Mark Chapters'],
										['remove', 'Remove']
									] as const
								).map(([k, lbl]) => (
									<button key={k} type="button" className={`cb-chip${sb === k ? ' active' : ''}`} onClick={() => setSb(k)}>
										{lbl}
									</button>
								))}
							</div>
						</>
					) : (
						<>
							<div className="cb-card" style={{borderColor: 'var(--border-acc)', background: 'var(--acc-soft)'}}>
								<strong style={{fontSize: '15.5px'}}>{isPlaylist && probeResult?.kind === 'playlist' ? `${selectedEntries.length} videos from "${probeResult.playlistTitle}"` : probeResult?.kind === 'video' ? probeResult.title : 'Ready to queue'}</strong>
								<div style={{fontSize: '13px', color: 'var(--fg-2)'}}>
									{audioOnly ? 'Audio only' : tier === 'best' ? 'Best quality' : `Up to ${tier}p`} · {opt === 'tv' ? 'MP4 H.264' : 'AV1 / VP9'} · SponsorBlock: {sb}
								</div>
								<div className="cb-mono" style={{fontSize: '12px', color: 'var(--acc-fg)'}}>
									{saveFolderLabel}
								</div>
							</div>
							<div className="cb-card" style={{gap: 0, padding: '4px 16px'}}>
								<div className="cb-set-item">
									<span>Download English sidecar subtitles (.vtt)</span>
									<button type="button" role="switch" aria-checked={subs} aria-label="Download English subtitles" className={`cb-sw${subs ? ' on' : ''}`} onClick={() => setSubs(v => !v)}>
										<span className="cb-sw-track">
											<span className="cb-sw-thumb" />
										</span>
									</button>
								</div>
							</div>
						</>
					)}
				</>
			)}
		</BottomSheet>
	)
}
