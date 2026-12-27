import type {ReactNode} from 'react'
import {CreelboxMark} from './CreelboxMark.js'
import type {SplashPhase} from './useEngineStart.js'

const STEPS: Record<Exclude<SplashPhase, 'hidden'>, {width: string; text: string}> = {boot: {width: '28%', text: 'Starting Creelbox…'}, engine: {width: '68%', text: 'Preparing download engine…'}, done: {width: '100%', text: 'Ready'}}

export function Splash({phase}: {phase: SplashPhase}): ReactNode {
	if (phase === 'hidden') return null
	const {width, text} = STEPS[phase]
	return (
		<div className={`cb-splash${phase === 'done' ? ' hide' : ''}`} aria-hidden={phase === 'done'}>
			<div className="cb-splash-icon">
				<CreelboxMark dark size={58} />
			</div>
			<div style={{fontSize: '26px', fontWeight: 800, letterSpacing: '-0.03em'}}>Creelbox</div>
			<div className="cb-splash-track">
				<span style={{width}} />
			</div>
			<div className="cb-mono" style={{fontSize: '12.5px', color: '#9AB7AD'}}>
				{text}
			</div>
		</div>
	)
}
