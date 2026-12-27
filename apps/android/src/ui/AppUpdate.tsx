import {useSyncExternalStore, type ReactNode} from 'react'
import {RefreshCw} from 'lucide-react'
import {appUpdate, checkAppUpdate, declineAppUpdate, installAppUpdate, onAppUpdate, type AppUpdate} from '../bridge/appUpdate.js'

function LoadingBar({version, percent}: {version: string; percent: number | null}): ReactNode {
	return (
		<>
			<div style={{fontSize: '13px', fontWeight: 600}}>
				Loading Creelbox {version}
				{percent === null ? '…' : ` · ${percent}%`}
			</div>
			<div className={`cb-prog${percent === null ? ' indeterminate' : ''}`} role="progressbar" aria-label={`Loading Creelbox ${version}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent ?? undefined}>
				<span style={percent === null ? undefined : {width: `${percent}%`}} />
			</div>
		</>
	)
}

/** The line on Pull about a new version of the app, until the user says "Later". */
export function AppUpdateNotice(): ReactNode {
	const update = useSyncExternalStore(onAppUpdate, appUpdate)
	if (update.kind === 'loading') {
		return (
			<div className="cb-card">
				<LoadingBar {...update} />
			</div>
		)
	}
	if (update.kind !== 'available' || update.declined) return null
	return (
		<div className="cb-card" role="status">
			<strong style={{fontSize: '14.5px'}}>Creelbox {update.version} is available</strong>
			{update.message ? <div style={{fontSize: '13px', color: 'var(--fg-2)', lineHeight: 1.45}}>{update.message}</div> : null}
			<div style={{display: 'flex', gap: '8px'}}>
				<button type="button" className="cb-btn-tonal cb-btn-sm on" onClick={() => void installAppUpdate(update.version)}>
					Update
				</button>
				<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => declineAppUpdate(update.version)}>
					Later
				</button>
			</div>
		</div>
	)
}

function statusText(update: AppUpdate): string | null {
	switch (update.kind) {
		case 'checking':
			return 'Checking GitHub Releases…'
		case 'upToDate':
			return 'You are on the latest release.'
		case 'available':
			return update.message ?? `v${update.version} is available.`
		case 'failed':
			return update.message
		case 'idle':
		case 'loading':
			return null
	}
}

/** The same in Settings, where the user can also look for a new version. */
export function AppUpdateControls(): ReactNode {
	const update = useSyncExternalStore(onAppUpdate, appUpdate)
	return (
		<>
			{update.kind === 'loading' ? (
				<LoadingBar {...update} />
			) : (
				<div role="status" style={{fontSize: '13px', color: 'var(--fg-2)'}}>
					{statusText(update)}
				</div>
			)}
			<div style={{display: 'flex', gap: '8px', flexWrap: 'wrap'}}>
				<button type="button" className={`${update.kind === 'available' ? 'cb-btn-tonal' : 'cb-btn-cta'} cb-btn-sm`} style={{flex: 1}} disabled={update.kind === 'checking' || update.kind === 'loading'} onClick={() => void checkAppUpdate()}>
					<RefreshCw size={15} aria-hidden />
					<span>Check for App Update</span>
				</button>
				{update.kind === 'available' ? (
					<button type="button" className="cb-btn-cta cb-btn-sm" onClick={() => void installAppUpdate(update.version)}>
						Install v{update.version}
					</button>
				) : null}
			</div>
		</>
	)
}
