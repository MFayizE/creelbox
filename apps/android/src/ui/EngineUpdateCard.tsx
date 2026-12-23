import {useSyncExternalStore, type ReactNode} from 'react'
import {RefreshCw} from 'lucide-react'
import {checkEngineUpdate, engineUpdate, installEngineUpdate, onEngineUpdate, restartForEngineUpdate, type EngineUpdate} from '../bridge/engineUpdate.js'

function statusText(update: EngineUpdate): string | null {
	switch (update.kind) {
		case 'checking':
			return 'Checking PyPI…'
		case 'upToDate':
			return 'yt-dlp is up to date.'
		case 'available':
			return update.message ?? `yt-dlp ${update.version} is available.`
		case 'installing':
			return `Installing yt-dlp ${update.version}…`
		case 'installed':
			return update.message ?? `yt-dlp ${update.version} is installed. Creelbox uses it after a restart.`
		case 'failed':
			return update.message
		case 'idle':
			return null
	}
}

/** Checks for a newer yt-dlp, and installs it only when the user says so. */
export function EngineUpdateCard(): ReactNode {
	const update = useSyncExternalStore(onEngineUpdate, engineUpdate)
	return (
		<div className="cb-card">
			<strong style={{fontSize: '14.5px'}}>Download engine</strong>
			<div style={{fontSize: '12.5px', color: 'var(--fg-2)', lineHeight: 1.55}}>yt-dlp reads the sites. A newer version can fix links that stopped working.</div>
			<div role="status" style={{fontSize: '13px', color: 'var(--fg-2)'}}>
				{statusText(update)}
			</div>
			{update.kind === 'available' ? (
				<button type="button" className="cb-btn-cta cb-btn-sm" onClick={() => void installEngineUpdate(update.version)}>
					Install yt-dlp {update.version}
				</button>
			) : update.kind === 'installed' ? (
				<button type="button" className="cb-btn-cta cb-btn-sm" onClick={() => void restartForEngineUpdate(update.version)}>
					Restart Creelbox
				</button>
			) : (
				<button type="button" className="cb-btn-tonal cb-btn-sm" disabled={update.kind === 'checking' || update.kind === 'installing'} onClick={() => void checkEngineUpdate()}>
					<RefreshCw size={15} aria-hidden />
					<span>Check for yt-dlp Update</span>
				</button>
			)}
		</div>
	)
}
