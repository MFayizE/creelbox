import {memo, useEffect, useState, type ReactNode} from 'react'
import {ArrowLeft, ChevronRight, Compass, Cookie, Download, FolderOpen, Globe, Info, RefreshCw, Search, Shield, SlidersHorizontal, Trash2, X} from 'lucide-react'
import type {UpdateCheckStatus} from '@shared/updaterTypes.js'
import {CreelboxEngine} from '../bridge/androidEnginePlugin.js'
import {EngineUpdateCard} from './EngineUpdateCard.js'

export type SettingsSection = null | 'downloads' | 'storage' | 'cookies' | 'explore' | 'network' | 'media' | 'system'

export interface AndroidPrefsState {
	meteredPolicy: 'pause' | 'warn' | 'allow'
	concurrent: number
	connections: number
	retries: number
	removeFinished: boolean
	showExplore: boolean
	searchEngine: 'DuckDuckGo' | 'Brave' | 'Google' | 'YouTube'
	pacing: 'off' | 'balanced' | 'careful'
	playlistScan: '25 items' | '50 items' | '100 items'
	audioPref: 'compatible' | 'surround'
	hdrPref: 'auto' | 'sdr' | 'hdr'
	filenameTpl: string
}

interface SettingsScreenProps {
	initialSection?: SettingsSection
	themeMode: 'system' | 'light' | 'dark'
	onThemeModeChange: (mode: 'system' | 'light' | 'dark') => void
	prefs: AndroidPrefsState
	onUpdatePrefs: (patch: Partial<AndroidPrefsState>) => void
	saveFolderLabel: string
	onChooseSaveFolder: () => Promise<void>
	cookiesFilePath: string | null
	onChooseCookieFile: () => Promise<void>
	onClearCookieFile: () => void
	onRequestSignOutExplore: () => void
	ytDlpVersion: string
	onToast: (msg: string) => void
	onClose: () => void
}

function SwitchRow({label, description, checked, onChange}: {label: string; description: string; checked: boolean; onChange: (next: boolean) => void}): ReactNode {
	return (
		<div className="cb-set-item">
			<div style={{minWidth: 0, flex: 1}}>
				<div style={{fontSize: '14.5px', fontWeight: 700}}>{label}</div>
				<div style={{fontSize: '12.5px', color: 'var(--fg-2)', marginTop: '2px', lineHeight: 1.4}}>{description}</div>
			</div>
			<button type="button" role="switch" aria-checked={checked} aria-label={label} className={`cb-sw${checked ? ' on' : ''}`} onClick={() => onChange(!checked)}>
				<span className="cb-sw-track">
					<span className="cb-sw-thumb" />
				</span>
			</button>
		</div>
	)
}

function StepperRow({label, description, value, min = 1, max, onChange}: {label: string; description: string; value: number; min?: number; max: number; onChange: (next: number) => void}): ReactNode {
	return (
		<div className="cb-set-item">
			<div style={{minWidth: 0, flex: 1}}>
				<div style={{fontSize: '14.5px', fontWeight: 700}}>{label}</div>
				<div style={{fontSize: '12.5px', color: 'var(--fg-2)', marginTop: '2px'}}>{description}</div>
			</div>
			<div style={{display: 'flex', alignItems: 'center', gap: '8px'}} className="cb-num">
				<button type="button" className="cb-btn-tonal cb-step-btn" aria-label={`Decrease ${label}`} onClick={() => onChange(Math.max(min, value - 1))}>
					−
				</button>
				<strong style={{minWidth: '24px', textAlign: 'center', fontSize: '15px'}}>{value}</strong>
				<button type="button" className="cb-btn-tonal cb-step-btn" aria-label={`Increase ${label}`} onClick={() => onChange(Math.min(max, value + 1))}>
					+
				</button>
			</div>
		</div>
	)
}

const METERED_OPTS: readonly AndroidPrefsState['meteredPolicy'][] = ['pause', 'warn', 'allow']
const SEARCH_OPTS: readonly AndroidPrefsState['searchEngine'][] = ['DuckDuckGo', 'Brave', 'Google', 'YouTube']
const PACING_OPTS: readonly AndroidPrefsState['pacing'][] = ['off', 'balanced', 'careful']
const SCAN_OPTS: readonly AndroidPrefsState['playlistScan'][] = ['25 items', '50 items', '100 items']
const AUDIO_OPTS: readonly AndroidPrefsState['audioPref'][] = ['compatible', 'surround']
const HDR_OPTS: readonly AndroidPrefsState['hdrPref'][] = ['auto', 'sdr', 'hdr']

function nextOf<T>(opts: readonly T[], current: T): T {
	return opts[(opts.indexOf(current) + 1) % opts.length]
}

export const SettingsScreen = memo(function SettingsScreen({initialSection = null, themeMode, onThemeModeChange, prefs, onUpdatePrefs, saveFolderLabel, onChooseSaveFolder, cookiesFilePath, onChooseCookieFile, onClearCookieFile, onRequestSignOutExplore, ytDlpVersion, onToast, onClose}: SettingsScreenProps): ReactNode {
	const [section, setSection] = useState<SettingsSection>(initialSection)
	const [search, setSearch] = useState('')
	const [cacheMb, setCacheMb] = useState<number>(0)
	const [abi, setAbi] = useState('arm64-v8a')
	const [updateStatus, setUpdateStatus] = useState<UpdateCheckStatus>({kind: 'idle'})
	const [savingDiag, setSavingDiag] = useState(false)

	useEffect(() => {
		void CreelboxEngine.getTempCacheStats()
			.then(s => setCacheMb(s.mb))
			.catch(() => undefined)
		void CreelboxEngine.getDeviceAbi()
			.then(a => setAbi(a.abi))
			.catch(() => undefined)
	}, [])

	const sectionTitles: Record<Exclude<SettingsSection, null>, string> = {downloads: 'Downloads & Mobile Data', storage: 'Storage & Filenames', cookies: 'Cookies & Sign-Ins', explore: 'Explore Browser', network: 'Network & Playlists', media: 'Media & Appearance', system: 'Diagnostics & Updates'}

	const title = section ? sectionTitles[section] : 'Settings'

	const categories: {id: Exclude<SettingsSection, null>; title: string; sub: string; keywords: string; icon: ReactNode}[] = [
		{id: 'downloads', title: 'Downloads & Mobile Data', sub: `${prefs.concurrent} concurrent · Mobile data: ${prefs.meteredPolicy}`, keywords: 'concurrent connections retries metered 4g 5g wifi mobile data', icon: <Download size={19} aria-hidden />},
		{id: 'storage', title: 'Storage & Filenames', sub: `${saveFolderLabel} · ${cacheMb} MB temp`, keywords: 'storage saf folder filename template cache temp', icon: <FolderOpen size={19} aria-hidden />},
		{id: 'cookies', title: 'Cookies & Sign-Ins', sub: cookiesFilePath ? 'Custom cookies.txt active' : 'Desktop sync · Import cookies.txt', keywords: 'cookies sign in login youtube google desktop netscape', icon: <Cookie size={19} aria-hidden />},
		{id: 'explore', title: 'Explore Browser', sub: `${prefs.showExplore ? 'Shown' : 'Hidden'} · Ad-Block · ${prefs.searchEngine}`, keywords: 'explore browser webview search engine ad block clear data', icon: <Compass size={19} aria-hidden />},
		{id: 'network', title: 'Network & Playlists', sub: `Pacing: ${prefs.pacing} · Scan ${prefs.playlistScan}`, keywords: 'network pacing playlist scan cooldown rate limit', icon: <Globe size={19} aria-hidden />},
		{id: 'media', title: 'Media & Appearance', sub: `Theme: ${themeMode} · ${prefs.audioPref} · HDR ${prefs.hdrPref}`, keywords: 'theme dark light system audio hdr appearance', icon: <SlidersHorizontal size={19} aria-hidden />},
		{id: 'system', title: 'Diagnostics & Updates', sub: `Creelbox v${window.appVersion} · yt-dlp ${ytDlpVersion}`, keywords: 'diagnostics logs update apk version chaquopy gpl', icon: <Info size={19} aria-hidden />}
	]

	const q = search.trim().toLowerCase()
	const filteredCats = categories.filter(c => !q || `${c.title} ${c.sub} ${c.keywords}`.toLowerCase().includes(q))

	async function handleClearCache(): Promise<void> {
		const res = await CreelboxEngine.clearTempCache()
		if (res.ok) {
			setCacheMb(0)
			onToast('Temporary cache cleared')
		} else {
			onToast(res.message ?? 'Could not clear cache')
		}
	}

	async function handleCheckAppUpdate(): Promise<void> {
		setUpdateStatus({kind: 'checking'})
		const next = await window.appApi.updater.check()
		setUpdateStatus(next)
	}

	async function handleInstallAppUpdate(): Promise<void> {
		const res = await window.appApi.updater.install()
		if (!res.ok) onToast(res.error)
	}

	async function handleSaveDiagnostics(): Promise<void> {
		setSavingDiag(true)
		try {
			const res = await window.appApi.logs.saveDiagnostics()
			if (res.ok) onToast(`Diagnostics saved to ${res.data.path}`)
			else onToast(res.error.message)
		} finally {
			setSavingDiag(false)
		}
	}

	return (
		<div className="cb-settings-overlay" role="region" aria-label="Settings">
			<header className="cb-topbar">
				<div className="cb-tb-left">
					<button
						type="button"
						className="cb-ic-btn"
						aria-label={section ? 'Back to Settings' : 'Close Settings'}
						onClick={() => {
							if (section) setSection(null)
							else onClose()
						}}
					>
						<ArrowLeft size={20} aria-hidden />
					</button>
					<span className="cb-tb-title">{title}</span>
				</div>
			</header>

			<div className="cb-body">
				<div className="cb-inner">
					{section === null ? (
						<>
							<div className="cb-search-wrap">
								<span className="cb-search-ic" aria-hidden>
									<Search size={18} />
								</span>
								<input className="cb-search-inp" type="search" enterKeyHint="search" aria-label="Search settings" placeholder="Search settings…" value={search} onChange={e => setSearch(e.target.value)} />
								{search ? (
									<button type="button" className="cb-ic-btn" style={{position: 'absolute', right: '2px'}} aria-label="Clear settings search" onClick={() => setSearch('')}>
										<X size={18} aria-hidden />
									</button>
								) : null}
							</div>

							{filteredCats.length === 0 ? (
								<div className="cb-empty">
									<div className="cb-empty-ic">
										<Search size={24} aria-hidden />
									</div>
									<strong style={{fontSize: '15.5px'}}>No matching settings</strong>
									<span style={{fontSize: '13px', color: 'var(--fg-2)'}}>Try searching for storage, mobile data, cookies, or theme.</span>
									<button type="button" className="cb-btn-tonal" onClick={() => setSearch('')}>
										Clear search
									</button>
								</div>
							) : (
								<div style={{display: 'flex', flexDirection: 'column'}}>
									{filteredCats.map(cat => (
										<button key={cat.id} type="button" className="cb-set-cat-row" onClick={() => setSection(cat.id)}>
											<span className="cb-set-cat-ic">{cat.icon}</span>
											<div style={{flex: 1, minWidth: 0}}>
												<div style={{fontSize: '15px', fontWeight: 700}}>{cat.title}</div>
												<div style={{fontSize: '12.5px', color: 'var(--fg-2)', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{cat.sub}</div>
											</div>
											<ChevronRight size={18} style={{color: 'var(--fg-3)'}} aria-hidden />
										</button>
									))}
								</div>
							)}
						</>
					) : null}

					{section === 'downloads' ? (
						<div className="cb-card" style={{gap: 0, padding: '4px 16px'}}>
							<div className="cb-set-item">
								<div>
									<div style={{fontSize: '14.5px', fontWeight: 700}}>Mobile data policy</div>
									<div style={{fontSize: '12.5px', color: 'var(--fg-2)'}}>Pause, warn, or allow on 4G and 5G</div>
								</div>
								<button type="button" className="cb-btn-tonal cb-btn-sm on" onClick={() => onUpdatePrefs({meteredPolicy: nextOf(METERED_OPTS, prefs.meteredPolicy)})}>
									{prefs.meteredPolicy}
								</button>
							</div>
							<StepperRow label="Downloads at once" description="Max 4 · lower saves battery" value={prefs.concurrent} max={4} onChange={v => onUpdatePrefs({concurrent: v})} />
							<StepperRow label="Connections per video" description="Max 8 parallel chunks" value={prefs.connections} max={8} onChange={v => onUpdatePrefs({connections: v})} />
							<StepperRow label="Auto-retry failed jobs" description="Max 5 automatic attempts" value={prefs.retries} min={0} max={5} onChange={v => onUpdatePrefs({retries: v})} />
							<SwitchRow label="Remove finished from queue" description="Saved files stay safely in your folder" checked={prefs.removeFinished} onChange={v => onUpdatePrefs({removeFinished: v})} />
						</div>
					) : null}

					{section === 'storage' ? (
						<>
							<div className="cb-card">
								<strong style={{fontSize: '14.5px'}}>Save Folder</strong>
								<div style={{fontSize: '12.5px', color: 'var(--fg-2)', lineHeight: 1.45}}>Downloads finish in private temporary storage, then copy to your chosen folder cleanly.</div>
								<div className="cb-mono" style={{fontSize: '12.5px', color: 'var(--acc-fg)', wordBreak: 'break-all'}}>
									{saveFolderLabel}
								</div>
								<div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
									<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => void onChooseSaveFolder()}>
										<FolderOpen size={16} aria-hidden />
										<span>Choose save folder</span>
									</button>
									<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => void window.appApi.shell.openFolder()}>
										<span>Open Downloads</span>
									</button>
								</div>
							</div>

							<div className="cb-card">
								<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px'}}>
									<div>
										<strong style={{fontSize: '14.5px'}}>Temporary cache</strong>
										<div style={{fontSize: '12.5px', color: 'var(--fg-2)', marginTop: '2px'}}>
											Partial and temporary files: <strong className="cb-num">{cacheMb} MB</strong>
										</div>
									</div>
									<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => void handleClearCache()}>
										<Trash2 size={16} aria-hidden />
										<span>Clear</span>
									</button>
								</div>
							</div>

							<div className="cb-card">
								<label htmlFor="cb-tpl-inp" style={{fontSize: '13px', fontWeight: 700, color: 'var(--fg-2)'}}>
									Filename template
								</label>
								<input
									id="cb-tpl-inp"
									type="text"
									className="cb-mono"
									value={prefs.filenameTpl}
									onChange={e => onUpdatePrefs({filenameTpl: e.target.value})}
									style={{minHeight: '48px', borderRadius: '12px', border: '1px solid var(--border-med)', background: 'var(--input)', color: 'var(--fg)', padding: '0 12px', fontSize: '13px'}}
								/>
								<div className="cb-chips">
									{['{title}', '{uploader}', '{id}', '{date}', '{resolution}'].map(tk => (
										<button key={tk} type="button" className="cb-chip" onClick={() => onUpdatePrefs({filenameTpl: `${prefs.filenameTpl.trim()} ${tk}`.trim()})}>
											{tk}
										</button>
									))}
								</div>
							</div>
						</>
					) : null}

					{section === 'cookies' ? (
						<>
							<div className="cb-banner">
								<strong>Google blocks sign-in in built-in browsers</strong>
								<span>Sites like Vimeo and SoundCloud sign in normally in Explore. For private or age-restricted YouTube videos, import a Netscape cookies.txt exported from desktop.</span>
							</div>

							<div className="cb-card">
								<strong style={{fontSize: '14.5px'}}>Cookies file (cookies.txt)</strong>
								<div className="cb-mono" style={{fontSize: '12px', color: cookiesFilePath ? 'var(--acc-fg)' : 'var(--fg-2)', wordBreak: 'break-all'}}>
									{cookiesFilePath ?? 'No cookies file selected'}
								</div>
								<div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
									<button type="button" className="cb-btn-cta cb-btn-sm" onClick={() => void onChooseCookieFile()}>
										Import cookies.txt
									</button>
									{cookiesFilePath ? (
										<button type="button" className="cb-btn-tonal cb-btn-sm danger" onClick={onClearCookieFile}>
											Clear
										</button>
									) : null}
								</div>
							</div>
						</>
					) : null}

					{section === 'explore' ? (
						<>
							<div className="cb-card" style={{gap: 0, padding: '4px 16px'}}>
								<SwitchRow label="Show Explore tab" description="Built-in ad-free browser for browsing sites" checked={prefs.showExplore} onChange={v => onUpdatePrefs({showExplore: v})} />
								<div className="cb-set-item">
									<div style={{fontSize: '14.5px', fontWeight: 700}}>Search engine</div>
									<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => onUpdatePrefs({searchEngine: nextOf(SEARCH_OPTS, prefs.searchEngine)})}>
										{prefs.searchEngine}
									</button>
								</div>
							</div>
							<button type="button" className="cb-btn-tonal danger" style={{width: '100%'}} onClick={onRequestSignOutExplore}>
								<Shield size={16} aria-hidden />
								<span>Clear Explore browsing data</span>
							</button>
						</>
					) : null}

					{section === 'network' ? (
						<div className="cb-card" style={{gap: 0, padding: '4px 16px'}}>
							<div className="cb-set-item">
								<div>
									<div style={{fontSize: '14.5px', fontWeight: 700}}>Gentle download pacing</div>
									<div style={{fontSize: '12.5px', color: 'var(--fg-2)'}}>Spaced waits to avoid site blocks</div>
								</div>
								<button type="button" className="cb-btn-tonal cb-btn-sm on" onClick={() => onUpdatePrefs({pacing: nextOf(PACING_OPTS, prefs.pacing)})}>
									{prefs.pacing}
								</button>
							</div>
							<div className="cb-set-item">
								<div>
									<div style={{fontSize: '14.5px', fontWeight: 700}}>Playlist items to scan</div>
									<div style={{fontSize: '12.5px', color: 'var(--fg-2)'}}>Initial entries scanned on open</div>
								</div>
								<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => onUpdatePrefs({playlistScan: nextOf(SCAN_OPTS, prefs.playlistScan)})}>
									{prefs.playlistScan}
								</button>
							</div>
						</div>
					) : null}

					{section === 'media' ? (
						<>
							<div className="cb-card">
								<strong style={{fontSize: '14.5px'}}>Theme</strong>
								<div className="cb-seg-group" role="group" aria-label="Theme">
									{(
										[
											['system', 'System'],
											['light', 'Light'],
											['dark', 'Dark']
										] as const
									).map(([mode, label]) => (
										<button key={mode} type="button" className={`cb-seg-btn${themeMode === mode ? ' active' : ''}`} onClick={() => onThemeModeChange(mode)}>
											{label}
										</button>
									))}
								</div>
							</div>
							<div className="cb-card" style={{gap: 0, padding: '4px 16px'}}>
								<div className="cb-set-item">
									<div style={{fontSize: '14.5px', fontWeight: 700}}>Audio preference</div>
									<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => onUpdatePrefs({audioPref: nextOf(AUDIO_OPTS, prefs.audioPref)})}>
										{prefs.audioPref}
									</button>
								</div>
								<div className="cb-set-item">
									<div>
										<div style={{fontSize: '14.5px', fontWeight: 700}}>HDR video</div>
										<div style={{fontSize: '12.5px', color: 'var(--fg-2)'}}>Auto matches your phone display</div>
									</div>
									<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => onUpdatePrefs({hdrPref: nextOf(HDR_OPTS, prefs.hdrPref)})}>
										{prefs.hdrPref.toUpperCase()}
									</button>
								</div>
							</div>
						</>
					) : null}

					{section === 'system' ? (
						<>
							<div className="cb-card">
								<strong style={{fontSize: '14.5px'}}>Creelbox Android · v{window.appVersion}</strong>
								<div style={{fontSize: '12.5px', color: 'var(--fg-2)', lineHeight: 1.55}}>
									ABI: <code className="cb-mono">{abi}</code> · minSdk 26
									<br />
									Engine: Chaquopy Python 3.11 + <code className="cb-mono">yt-dlp {ytDlpVersion}</code>
									<br />
									Muxer: Android <code className="cb-mono">MediaMuxer</code> + QuickJS-ng
									<br />
									Licence: GNU GPL-3.0-or-later
								</div>
								<div style={{fontSize: '13px', color: 'var(--fg-2)'}}>
									{updateStatus.kind === 'checking' ? 'Checking GitHub Releases…' : updateStatus.kind === 'upToDate' ? 'You are on the latest release.' : updateStatus.kind === 'available' ? `v${updateStatus.info.version} is available.` : updateStatus.kind === 'error' ? updateStatus.message : null}
								</div>
								<div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
									<button type="button" className="cb-btn-cta cb-btn-sm" style={{flex: 1}} onClick={() => void handleCheckAppUpdate()}>
										<RefreshCw size={15} aria-hidden />
										<span>Check for App Update</span>
									</button>
									{updateStatus.kind === 'available' ? (
										<button type="button" className="cb-btn-cta cb-btn-sm" onClick={() => void handleInstallAppUpdate()}>
											Install v{updateStatus.info.version}
										</button>
									) : null}
								</div>
							</div>

							<EngineUpdateCard />

							<button type="button" className="cb-btn-tonal cb-btn-sm" disabled={savingDiag} onClick={() => void handleSaveDiagnostics()}>
								<span>{savingDiag ? 'Saving…' : 'Save Diagnostics'}</span>
							</button>
						</>
					) : null}
				</div>
			</div>
		</div>
	)
})
