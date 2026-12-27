import type {ReactNode} from 'react'
import {BottomSheet} from './BottomSheet.js'
import {ProfileIcon, type AndroidProfileSummary} from './PullScreen.js'

interface ProfilePickerSheetProps {
	open: boolean
	profiles: readonly AndroidProfileSummary[]
	activeProfileId: string
	onSelect: (id: string) => void
	onClose: () => void
}

export function ProfilePickerSheet({open, profiles, activeProfileId, onSelect, onClose}: ProfilePickerSheetProps): ReactNode {
	return (
		<BottomSheet open={open} title="Choose Active Profile" onClose={onClose}>
			{profiles
				.filter(p => !p.hidden)
				.map(p => (
					<button
						key={p.id}
						type="button"
						aria-pressed={p.id === activeProfileId}
						className={`cb-btn-tonal${p.id === activeProfileId ? ' on' : ''}`}
						style={{justifyContent: 'space-between', width: '100%'}}
						onClick={() => {
							onSelect(p.id)
							onClose()
						}}
					>
						<span style={{display: 'flex', alignItems: 'center', gap: '10px', textAlign: 'left', minWidth: 0}}>
							<ProfileIcon icon={p.icon} size={18} />
							<span>{p.name}</span>
						</span>
						<span style={{fontSize: '12px', opacity: 0.82, whiteSpace: 'nowrap'}}>{p.codec}</span>
					</button>
				))}
		</BottomSheet>
	)
}
