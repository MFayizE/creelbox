import {memo, useEffect, useRef, useState, type ReactNode, type SyntheticEvent} from 'react'
import {ArrowLeft, Compass, Home, RotateCw, Settings, ShieldCheck, ShieldOff, X} from 'lucide-react'
import type {ExploreTabsState, ExploreViewState} from '@shared/types.js'
import type {DetectedExploreLink} from '../bridge/androidExplorePlugin.js'
import {readStoredText, storeText, YOUTUBE_NOTICE_KEY} from './androidStorage.js'
import {searchAddress, type SearchEngine} from './searchEngines.js'

interface ExploreScreenProps {
	overlayOpen: boolean
	viewState: ExploreViewState
	tabsState: ExploreTabsState
	detectedLinks: readonly DetectedExploreLink[]
	hasCookies: boolean
	searchEngine: SearchEngine
	toast?: ReactNode
	onQuickPullUrl: (url: string) => void
	onOpenSniffSheet: () => void
	onOpenTabsSheet: () => void
	onToggleAdBlock: (enabled: boolean) => void
	onOpenCookiesSettings: () => void
	onOpenSettings: () => void
}

const SPEED_DIAL = [
	{id: 'youtube', label: 'YouTube', sub: 'Videos, Shorts and mixes', url: 'https://m.youtube.com/', badge: 'YT', color: '#FF0033'},
	{id: 'vimeo', label: 'Vimeo', sub: '4K cinema & signed-in screeners', url: 'https://vimeo.com/', badge: 'VM', color: '#1AB7EA'},
	{id: 'twitch', label: 'Twitch', sub: 'Past broadcasts and clips', url: 'https://m.twitch.tv/', badge: 'TW', color: '#9146FF'},
	{id: 'soundcloud', label: 'SoundCloud', sub: 'Tracks, sets and playlists', url: 'https://m.soundcloud.com/', badge: 'SC', color: '#FF5500'}
] as const

const BARE_HOST_WITH_PATH = /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}(?::\d+)?[/?#]\S*$/i
const BARE_HOST = /^(?:[\p{L}\p{N}-]+\.)+([a-z]{2,})(?::\d+)?$/iu
// Two letters are a country, or the ending of a file that somebody searches for.
const SITE_ENDINGS = new Set('com net org edu gov info biz app dev site online video live stream media news blog shop store xyz club cloud page wiki social tube film studio music radio'.split(' '))
const FILE_ENDINGS = new Set('js ts py rs sh md go cs rb db gz'.split(' '))
const WWW_HOST = /^www\.[^\s/?#]+\.[^\s/?#]+(?:[/?#]\S*)?$/i

export function displayExploreHost(rawUrl: string): string {
	const trimmed = rawUrl.trim()
	if (!trimmed) return ''
	try {
		return new URL(trimmed).hostname.replace(/^www\./i, '')
	} catch {
		return trimmed
	}
}

function isSiteName(text: string): boolean {
	const ending = BARE_HOST.exec(text)?.[1]?.toLowerCase()
	return ending !== undefined && (SITE_ENDINGS.has(ending) || (ending.length === 2 && !FILE_ENDINGS.has(ending)))
}

export function normalizeExploreAddress(raw: string, engine: SearchEngine): string {
	const trimmed = raw.trim()
	if (!trimmed) return 'https://m.youtube.com/'
	if (/^https?:\/\//i.test(trimmed)) return trimmed
	if (!/\s/.test(trimmed) && (WWW_HOST.test(trimmed) || BARE_HOST_WITH_PATH.test(trimmed) || isSiteName(trimmed))) return `https://${trimmed}`
	return searchAddress(engine, trimmed)
}

export const ExploreScreen = memo(function ExploreScreen({overlayOpen, viewState, tabsState, detectedLinks, hasCookies, searchEngine, toast, onQuickPullUrl, onOpenSniffSheet, onOpenTabsSheet, onToggleAdBlock, onOpenCookiesSettings, onOpenSettings}: ExploreScreenProps): ReactNode {
	const viewportRef = useRef<HTMLDivElement>(null)
	const addressInputRef = useRef<HTMLInputElement>(null)
	const [addressDraft, setAddressDraft] = useState(viewState.url || '')
	const [editingAddress, setEditingAddress] = useState(false)
	const [noticeClosed, setNoticeClosed] = useState(() => readStoredText(YOUTUBE_NOTICE_KEY) === 'true')

	const activeTab = tabsState.tabs.find(t => t.id === tabsState.activeTabId) ?? tabsState.tabs[0]
	const atHome = activeTab ? activeTab.atHome : !viewState.url
	const displayedAddress = editingAddress ? addressDraft : displayExploreHost(viewState.url || '')

	useEffect(() => {
		void window.appApi.explore.setActive(true)
		return () => {
			void window.appApi.explore.setVisible(false)
			void window.appApi.explore.setActive(false)
		}
	}, [])

	useEffect(() => {
		const el = viewportRef.current
		if (!el) return

		const sync = (): void => {
			if (overlayOpen || atHome) {
				void window.appApi.explore.setVisible(false)
				return
			}
			const rect = el.getBoundingClientRect()
			if (rect.width > 0 && rect.height > 0) {
				void window.appApi.explore.setBounds({x: Math.round(rect.left), y: Math.round(rect.top), width: Math.round(rect.width), height: Math.round(rect.height)})
				void window.appApi.explore.setVisible(true)
			}
		}

		sync()
		const ro = new ResizeObserver(sync)
		ro.observe(el)
		return () => {
			ro.disconnect()
		}
	}, [overlayOpen, atHome, viewState.url])

	useEffect(() => {
		if (!editingAddress) return
		// One frame later: the tap that opens the field sets the cursor last.
		const frame = requestAnimationFrame(() => addressInputRef.current?.select())
		return () => cancelAnimationFrame(frame)
	}, [editingAddress])

	function handleSubmit(e: SyntheticEvent<HTMLFormElement>): void {
		e.preventDefault()
		setEditingAddress(false)
		addressInputRef.current?.blur()
		const target = normalizeExploreAddress(addressDraft, searchEngine)
		void window.appApi.explore.navigate({kind: 'address', url: target})
	}

	const isYoutube = viewState.url.includes('youtube.com') || viewState.url.includes('youtu.be')
	const canPullCurrent = /^https?:\/\//i.test(viewState.url) && viewState.url !== 'https://m.youtube.com/' && viewState.url !== 'https://www.youtube.com/'
	const adBlockOn = viewState.adBlock !== 'off'

	return (
		<div className="cb-exp-wrap">
			{isYoutube && !hasCookies && !noticeClosed ? (
				<div className="cb-exp-notice">
					<span style={{flex: '1 1 110px', minWidth: 0}}>
						<strong>YouTube:</strong> Google blocks sign-in in built-in browsers
					</span>
					<div style={{display: 'flex', alignItems: 'center', marginLeft: 'auto'}}>
						<button type="button" className="cb-sec-link" onClick={onOpenCookiesSettings}>
							Import cookies
						</button>
						<button
							type="button"
							className="cb-ic-btn"
							aria-label="Close this notice"
							onClick={() => {
								storeText(YOUTUBE_NOTICE_KEY, 'true')
								setNoticeClosed(true)
							}}
						>
							<X size={18} aria-hidden />
						</button>
					</div>
				</div>
			) : null}

			{viewState.loading ? (
				<div className="cb-prog indeterminate" role="progressbar" aria-label="Loading page" aria-valuemin={0} aria-valuemax={100} style={{flexShrink: 0}}>
					<span />
				</div>
			) : null}
			{viewState.error ? (
				<div className="cb-banner err" role="alert" style={{margin: '6px 10px 0'}}>
					<span>{viewState.error === 'proxy' ? 'Could not reach the proxy for this page.' : 'Could not load this page.'}</span>
					<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => void window.appApi.explore.navigate({kind: 'reload'})}>
						Reload page
					</button>
				</div>
			) : null}

			{/* Native WebView Host OR Speed Dial Home */}
			<div ref={viewportRef} className="cb-exp-viewport">
				{atHome ? (
					<div className="cb-inner" style={{padding: '20px 16px 24px'}}>
						<div style={{textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '12px 0'}}>
							<div className="cb-empty-ic">
								<Compass size={26} aria-hidden />
							</div>
							<h2 style={{fontSize: '20px', fontWeight: 800, letterSpacing: '-0.025em', margin: 0}}>Explore 2,000+ sites</h2>
							<p style={{fontSize: '13.5px', color: 'var(--fg-2)', margin: 0, maxWidth: '280px', lineHeight: 1.45}}>Browse ad-free inside Creelbox. Long-press any link or tap Pull in the bottom bar.</p>
						</div>
						<div style={{display: 'flex', flexDirection: 'column', gap: '10px'}}>
							{SPEED_DIAL.map(site => (
								<button key={site.id} type="button" className="cb-card cb-card-btn" style={{flexDirection: 'row', alignItems: 'center', padding: '14px'}} onClick={() => void window.appApi.explore.navigate({kind: 'address', url: site.url})}>
									<span style={{width: '44px', height: '44px', borderRadius: '12px', background: site.color, color: '#fff', fontWeight: 800, fontSize: '13px', display: 'grid', placeItems: 'center', flexShrink: 0}}>{site.badge}</span>
									<div style={{minWidth: 0, flex: 1}}>
										<div style={{fontSize: '15px', fontWeight: 700}}>{site.label}</div>
										<div style={{fontSize: '12.5px', color: 'var(--fg-2)', marginTop: '2px'}}>{site.sub}</div>
									</div>
								</button>
							))}
						</div>
					</div>
				) : null}
			</div>

			{toast}

			{/* Prototype Bottom Thumb Dock (matches .exp-dock) */}
			<div className="cb-exp-dock">
				{!atHome && viewState.canGoBack ? (
					<button type="button" className="cb-ic-btn" aria-label="Back" onClick={() => void window.appApi.explore.navigate({kind: 'back'})}>
						<ArrowLeft size={19} aria-hidden />
					</button>
				) : (
					<button type="button" className="cb-ic-btn" aria-label="Explore Home" onClick={() => void window.appApi.explore.tabCommand({kind: 'home'})}>
						<Home size={19} aria-hidden />
					</button>
				)}

				{/* The field takes words to search for too, which are no valid address. */}
				<form className="cb-exp-pill" noValidate onSubmit={handleSubmit}>
					<input
						ref={addressInputRef}
						className="cb-exp-input"
						type="url"
						inputMode="url"
						enterKeyHint="go"
						aria-label="Explore address bar"
						placeholder="Search or type a link"
						value={displayedAddress}
						onFocus={() => {
							setAddressDraft(viewState.url || '')
							setEditingAddress(true)
						}}
						onBlur={() => setEditingAddress(false)}
						onChange={e => setAddressDraft(e.target.value)}
					/>
					{detectedLinks.length > 0 ? (
						<button type="button" className="cb-sniff-pill" onClick={onOpenSniffSheet}>
							{detectedLinks.length} found
						</button>
					) : canPullCurrent ? (
						<button type="button" className="cb-sniff-pill" onClick={() => onQuickPullUrl(viewState.url)}>
							Pull
						</button>
					) : null}
				</form>

				{!atHome ? (
					<button type="button" className="cb-ic-btn" aria-label="Reload page" onClick={() => void window.appApi.explore.navigate({kind: 'reload'})}>
						<RotateCw size={18} aria-hidden />
					</button>
				) : null}

				<button type="button" className="cb-ic-btn" aria-label={`Switch tabs (${tabsState.tabs.length} open)`} onClick={onOpenTabsSheet} style={{border: '1.5px solid var(--border-med)', fontSize: '13px', fontWeight: 800}}>
					{tabsState.tabs.length}
				</button>

				<button type="button" className={`cb-ic-btn cb-exp-extra${adBlockOn ? ' on' : ''}`} aria-label={adBlockOn ? 'Disable ad blocker' : 'Enable ad blocker'} aria-pressed={adBlockOn} onClick={() => onToggleAdBlock(!adBlockOn)}>
					{adBlockOn ? <ShieldCheck size={19} aria-hidden /> : <ShieldOff size={19} aria-hidden />}
				</button>

				<button type="button" className="cb-ic-btn cb-exp-extra" aria-label="Open Settings" onClick={onOpenSettings}>
					<Settings size={19} aria-hidden />
				</button>
			</div>
		</div>
	)
})
