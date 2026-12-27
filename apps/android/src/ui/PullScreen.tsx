import {memo, useState, type ReactNode} from 'react'
import {AlertCircle, ChevronRight, ClipboardPaste, Download, Film, Headphones, ListVideo, Loader2, Scissors, SlidersHorizontal, Subtitles, WandSparkles} from 'lucide-react'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {readAndroidClipboard} from '../bridge/androidEnginePlugin.js'
import {triggerLightHaptic} from '../bridge/capacitorRuntime.js'
import {folderLabel} from '../bridge/savePreferences.js'
import {AppUpdateNotice} from './AppUpdate.js'
import {isLikelyPlaylistUrl} from './playlistUtils.js'

export type AndroidProfileIcon = 'film' | 'sliders' | 'scissors' | 'audio' | 'subtitles'

export interface AndroidProfileSummary {
	id: string
	name: string
	codec: string
	tier: string
	res: string
	opt: 'best' | 'tv'
	hidden?: boolean
	subfolder: string
	icon: AndroidProfileIcon
}

interface PullScreenProps {
	urlText: string
	onUrlTextChange: (next: string) => void
	activeProfile: AndroidProfileSummary
	quickProfiles: readonly AndroidProfileSummary[]
	saveFolderLabel: string
	activeJob: QueueItem | null
	isOffline: boolean
	/** Quick Pull reads a playlist, which can take a while. */
	readingPlaylist: boolean
	onStopReading: () => void
	onSelectProfile: (profileId: string) => void
	onOpenProfilePicker: () => void
	onManageProfiles: () => void
	onQuickPull: (urls: string[]) => void
	onInteractive: (url: string) => void
	onOpenQueueItem: (item: QueueItem) => void
}

export function ProfileIcon({icon, size = 18}: {icon: AndroidProfileIcon; size?: number}): ReactNode {
	if (icon === 'audio') return <Headphones size={size} aria-hidden />
	if (icon === 'subtitles') return <Subtitles size={size} aria-hidden />
	if (icon === 'sliders') return <SlidersHorizontal size={size} aria-hidden />
	if (icon === 'scissors') return <Scissors size={size} aria-hidden />
	return <Film size={size} aria-hidden />
}

function extractUrls(raw: string): string[] {
	const matches = raw
		.split(/\r?\n|\s+/)
		.map(s => s.trim())
		.filter(s => /^https?:\/\//i.test(s))
	return [...new Set(matches)]
}

export const PullScreen = memo(function PullScreen({urlText, onUrlTextChange, activeProfile, quickProfiles, saveFolderLabel, activeJob, isOffline, readingPlaylist, onStopReading, onSelectProfile, onOpenProfilePicker, onManageProfiles, onQuickPull, onInteractive, onOpenQueueItem}: PullScreenProps): ReactNode {
	const [batchMode, setBatchMode] = useState(false)
	const [urlError, setUrlError] = useState<string | null>(null)

	const urls = extractUrls(urlText)

	async function handlePaste(): Promise<void> {
		setUrlError(null)
		try {
			const clip = (await readAndroidClipboard()).trim()
			if (!clip) {
				setUrlError('Clipboard is empty.')
				return
			}
			const next = batchMode && urlText.trim() ? `${urlText.trim()}\n${clip}` : clip
			onUrlTextChange(next)
			void triggerLightHaptic()
		} catch {
			setUrlError('Tap the text box and paste directly from your keyboard.')
		}
	}

	function handleQuickPullClick(): void {
		if (readingPlaylist) return
		if (urls.length === 0) {
			setUrlError('Paste a valid http:// or https:// video link first.')
			return
		}
		setUrlError(null)
		onQuickPull(urls)
	}

	function handleInteractiveClick(): void {
		if (urls.length === 0) {
			setUrlError('Paste a valid http:// or https:// video link first.')
			return
		}
		setUrlError(null)
		onInteractive(urls[0])
	}

	return (
		<div className="cb-inner">
			{isOffline ? (
				<div className="cb-banner" role="status">
					<strong>You are offline</strong>
					<span>Active downloads are paused and will resume automatically when you reconnect.</span>
				</div>
			) : null}

			<AppUpdateNotice />

			{/* Calm Hero Composer matching android-prototype.html */}
			<div className={`cb-composer${urlError ? ' has-err' : ''}`}>
				<textarea
					className="cb-url-ta"
					inputMode="url"
					enterKeyHint={batchMode ? 'enter' : 'go'}
					autoCapitalize="off"
					autoCorrect="off"
					spellCheck={false}
					rows={batchMode ? 4 : 3}
					placeholder="Paste a video, playlist, or batch of links…"
					aria-label="Video or playlist links"
					value={urlText}
					onChange={e => {
						setUrlError(null)
						onUrlTextChange(e.target.value)
					}}
					onKeyDown={e => {
						// One link per line: in Batch, Enter only starts the next one.
						if (e.key === 'Enter' && !e.shiftKey && !batchMode) {
							e.preventDefault()
							handleQuickPullClick()
						}
					}}
				/>

				{urlError ? (
					<div style={{fontSize: '12.5px', fontWeight: 600, color: 'var(--err)', display: 'flex', alignItems: 'center', gap: '6px'}} role="alert">
						<AlertCircle size={14} aria-hidden />
						<span>{urlError}</span>
					</div>
				) : null}

				{readingPlaylist ? (
					<div style={{fontSize: '12.5px', color: 'var(--acc-fg)', fontWeight: 700}} role="status">
						Reading the playlist…
					</div>
				) : urls.length > 1 ? (
					<div style={{fontSize: '12.5px', color: 'var(--acc-fg)', fontWeight: 700}}>Batch ready: {urls.length} unique links</div>
				) : urls.length === 1 && isLikelyPlaylistUrl(urls[0]) ? (
					<div style={{fontSize: '12.5px', color: 'var(--acc-fg)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px'}}>
						<ListVideo size={14} aria-hidden />
						<span>Playlist detected — tap Interactive to pick videos or Quick Pull all</span>
					</div>
				) : null}

				<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px'}}>
					<div style={{display: 'flex', gap: '8px'}}>
						<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => void handlePaste()}>
							<ClipboardPaste size={16} aria-hidden />
							<span>Paste</span>
						</button>
						<button type="button" className={`cb-btn-tonal cb-btn-sm${batchMode ? ' on' : ''}`} aria-pressed={batchMode} onClick={() => setBatchMode(v => !v)}>
							Batch
						</button>
					</div>
					{urlText ? (
						<button
							type="button"
							className="cb-btn-tonal cb-btn-sm"
							onClick={() => {
								setUrlError(null)
								onUrlTextChange('')
							}}
						>
							Clear
						</button>
					) : null}
				</div>

				{/* Recipe Strip */}
				<button type="button" className="cb-recipe-strip" onClick={onOpenProfilePicker} aria-label={`Active profile ${activeProfile.name}, tap to switch`}>
					<div style={{display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0}}>
						<span style={{color: 'var(--acc-fg)', display: 'grid', placeItems: 'center'}}>
							<ProfileIcon icon={activeProfile.icon} size={18} />
						</span>
						<div style={{minWidth: 0}}>
							<div style={{fontSize: '13.5px', fontWeight: 700}}>
								{activeProfile.name} <span style={{fontWeight: 500, color: 'var(--fg-2)'}}>· {activeProfile.codec}</span>
							</div>
							<div className="cb-mono" style={{fontSize: '12px', color: 'var(--fg-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
								{`Save to: ${folderLabel(saveFolderLabel, activeProfile.subfolder)}`}
							</div>
						</div>
					</div>
					<ChevronRight size={18} style={{color: 'var(--fg-3)', flexShrink: 0}} aria-hidden />
				</button>

				{/* Dual Action Row: Interactive | Quick Pull */}
				<div className="cb-pull-actions">
					{readingPlaylist ? (
						<>
							{/* Not in the place of Quick Pull: a double tap there must not stop what it started. */}
							<button type="button" className="cb-btn-tonal" onClick={onStopReading}>
								Stop
							</button>
							<button type="button" className="cb-btn-cta" disabled aria-busy>
								<Loader2 size={18} style={{animation: 'cb-spin 1s linear infinite'}} aria-hidden />
								<span>Working…</span>
							</button>
						</>
					) : (
						<>
							<button type="button" className="cb-btn-tonal" onClick={handleInteractiveClick}>
								<WandSparkles size={17} aria-hidden />
								<span>Interactive</span>
							</button>
							<button type="button" className="cb-btn-cta" onClick={handleQuickPullClick}>
								<Download size={18} aria-hidden />
								<span>{urls.length > 1 ? `Pull ${urls.length}` : 'Quick Pull'}</span>
							</button>
						</>
					)}
				</div>
			</div>

			{/* Horizontal Quick Profiles Chips */}
			<div style={{display: 'flex', flexDirection: 'column', gap: '6px'}}>
				<div className="cb-sec-row">
					<span>Quick Profiles</span>
					<button type="button" className="cb-sec-link" onClick={onManageProfiles}>
						<span>Manage</span>
						<ChevronRight size={15} aria-hidden />
					</button>
				</div>
				<div className="cb-chips">
					{quickProfiles.map(p => (
						<button key={p.id} type="button" aria-pressed={p.id === activeProfile.id} className={`cb-chip${p.id === activeProfile.id ? ' active' : ''}`} onClick={() => onSelectProfile(p.id)}>
							<ProfileIcon icon={p.icon} size={15} />
							<span>{p.name}</span>
						</button>
					))}
				</div>
			</div>

			{/* Active Transfer Card OR Share Sheet Tip */}
			{activeJob ? (
				<button type="button" className="cb-card cb-card-btn" onClick={() => onOpenQueueItem(activeJob)}>
					<div className="cb-sec-row">
						<span>Active Transfer</span>
						<span className={`cb-badge ${activeJob.status}`}>{activeJob.status === QUEUE_STATUS.running ? `${Math.round(activeJob.progressPercent)}%` : 'Saving…'}</span>
					</div>
					<div style={{fontSize: '14.5px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{activeJob.title}</div>
					<div className="cb-prog" role="progressbar" aria-label={activeJob.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(Math.max(0, Math.min(100, activeJob.progressPercent)))}>
						<span style={{width: `${Math.max(2, Math.min(100, activeJob.progressPercent))}%`}} />
					</div>
				</button>
			) : (
				<div className="cb-card" style={{background: 'var(--surf-2)', border: 'none'}}>
					<strong style={{fontSize: '14px'}}>Share directly from YouTube or Chrome</strong>
					<div style={{fontSize: '13px', color: 'var(--fg-2)', lineHeight: 1.5}}>
						Tap <strong>Share</strong>, then <strong>Creelbox</strong> anywhere on Android to open the link for confirmation.
					</div>
				</div>
			)}
		</div>
	)
})
