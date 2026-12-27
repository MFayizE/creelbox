import {useState, type ReactNode} from 'react'
import {Check} from 'lucide-react'
import {CreelboxEngine} from '../bridge/androidEnginePlugin.js'
import {CreelboxMark} from './CreelboxMark.js'

interface OnboardingProps {
	dark: boolean
	saveFolderLabel: string
	onChooseSaveFolder: () => Promise<void>
	onDone: () => void
}

/** The page of the first start. Nothing on it has to be answered. */
export function Onboarding({dark, saveFolderLabel, onChooseSaveFolder, onDone}: OnboardingProps): ReactNode {
	const [notifGranted, setNotifGranted] = useState(false)
	return (
		<div className="cb-onboard" role="dialog" aria-modal="true" aria-label="Welcome to Creelbox">
			<div className="cb-onboard-scroll">
				<CreelboxMark dark={dark} size={44} />
				<h1 style={{fontSize: '26px', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.15, margin: 0}}>Save videos straight to your phone.</h1>
				<p style={{fontSize: '14px', color: 'var(--fg-2)', lineHeight: 1.5, margin: 0}}>Pick where Creelbox saves finished downloads. You can change this anytime in Settings.</p>

				<div className="cb-card">
					<strong style={{fontSize: '14.5px'}}>Save folder</strong>
					<div className="cb-mono" style={{fontSize: '12px', color: 'var(--acc-fg)'}}>
						{saveFolderLabel}
					</div>
					<button type="button" className="cb-btn-tonal cb-btn-sm" style={{alignSelf: 'flex-start'}} onClick={() => void onChooseSaveFolder()}>
						Choose save folder
					</button>
				</div>

				<div className="cb-card">
					<strong style={{fontSize: '14.5px'}}>Download notifications</strong>
					<div style={{fontSize: '13px', color: 'var(--fg-2)', lineHeight: 1.45}}>See live download progress and finished alerts while using other apps.</div>
					<button type="button" className={`cb-btn-tonal cb-btn-sm${notifGranted ? ' on' : ''}`} style={{alignSelf: 'flex-start'}} onClick={() => void CreelboxEngine.requestNotificationPermission().then(res => setNotifGranted(res.granted))}>
						{notifGranted ? <Check size={16} aria-hidden /> : null}
						<span>{notifGranted ? 'Notifications enabled' : 'Allow notifications'}</span>
					</button>
				</div>

				<div className="cb-card">
					<strong style={{fontSize: '14.5px'}}>Share from any app</strong>
					<div style={{fontSize: '13px', color: 'var(--fg-2)', lineHeight: 1.45}}>
						Tap <strong>Share</strong>, then <strong>Creelbox</strong> in YouTube, Chrome, or any app to queue a link right away.
					</div>
				</div>
			</div>
			<div style={{display: 'flex', gap: '10px', flexShrink: 0}}>
				<button type="button" className="cb-btn-tonal" style={{flex: 1}} onClick={onDone}>
					Skip
				</button>
				<button type="button" className="cb-btn-cta" style={{flex: 1.3}} onClick={onDone}>
					Continue
				</button>
			</div>
		</div>
	)
}
