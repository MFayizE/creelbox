import type {ReactNode} from 'react'
import {RES_TO_TIER} from './androidStorage.js'

const CODECS = [
	['best', 'Best quality'],
	['tv', 'Smart TV H.264']
] as const

interface FormatChoiceProps {
	opt: 'best' | 'tv'
	/** `audio` for sound only, which has no codec to choose. */
	tier: string
	onOpt: (opt: 'best' | 'tv') => void
	onTier: (tier: string, name: string) => void
}

function Choice({name, options}: {name: string; options: readonly {label: string; active: boolean; choose: () => void}[]}): ReactNode {
	return (
		<>
			<div className="cb-sec-row">
				<span>{name}</span>
			</div>
			<div role="group" aria-label={name} style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px'}}>
				{options.map(({label, active, choose}) => (
					<button key={label} type="button" aria-pressed={active} className={`cb-btn-tonal cb-btn-sm${active ? ' on' : ''}`} onClick={choose}>
						{label}
					</button>
				))}
			</div>
		</>
	)
}

/** Codec and resolution, for a profile and for one download. */
export function FormatChoice({opt, tier, onOpt, onTier}: FormatChoiceProps): ReactNode {
	return (
		<>
			{tier === 'audio' ? null : <Choice name="Codec" options={CODECS.map(([value, label]) => ({label, active: opt === value, choose: () => onOpt(value)}))} />}
			<Choice name="Resolution" options={Object.entries(RES_TO_TIER).map(([label, value]) => ({label, active: tier === value, choose: () => onTier(value, label)}))} />
		</>
	)
}
