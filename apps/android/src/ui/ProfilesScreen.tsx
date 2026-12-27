import {memo, useState, type ReactNode} from 'react'
import {Check, Pin, Users, X} from 'lucide-react'
import {ProfileIcon, type AndroidProfileSummary} from './PullScreen.js'
import {MAX_PINS} from './useProfiles.js'

type ProfileFilter = 'all' | 'video' | 'audio' | 'hidden'

interface ProfilesScreenProps {
	profiles: readonly AndroidProfileSummary[]
	activeProfileId: string
	pinnedIds: readonly string[]
	onActivate: (profileId: string) => void
	onTogglePin: (profileId: string) => void
	onEdit: (profile: AndroidProfileSummary) => void
	onToggleHidden: (profileId: string) => void
}

export const ProfilesScreen = memo(function ProfilesScreen({profiles, activeProfileId, pinnedIds, onActivate, onTogglePin, onEdit, onToggleHidden}: ProfilesScreenProps): ReactNode {
	const [filter, setFilter] = useState<ProfileFilter>('all')

	const filtered = profiles.filter(p => {
		const isVideo = p.tier !== 'audio' && p.icon !== 'subtitles'
		if (filter === 'video') return isVideo && !p.hidden
		if (filter === 'audio') return !isVideo && !p.hidden
		if (filter === 'hidden') return p.hidden === true
		return !p.hidden
	})

	return (
		<div className="cb-inner">
			<div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
				<div className="cb-sec-row">
					<span>
						Pinned to Pull ({pinnedIds.length}/{MAX_PINS})
					</span>
				</div>
				<div className="cb-chips">
					{pinnedIds.length > 0 ? (
						pinnedIds.map((id, idx) => {
							const p = profiles.find(pr => pr.id === id)
							if (!p) return null
							return (
								<button key={p.id} type="button" className="cb-chip active" onClick={() => onTogglePin(p.id)} aria-label={`Unpin ${p.name}`}>
									<span>
										{idx + 1}. {p.name}
									</span>
									<X size={14} aria-hidden />
								</button>
							)
						})
					) : (
						<span style={{fontSize: '13px', color: 'var(--fg-2)'}}>No pinned profiles. Tap the pin icon on any profile below.</span>
					)}
				</div>
			</div>

			<div className="cb-chips">
				{(
					[
						['all', 'All'],
						['video', 'Video'],
						['audio', 'Audio & Subs'],
						['hidden', 'Hidden']
					] as const
				).map(([key, label]) => (
					<button key={key} type="button" aria-pressed={filter === key} className={`cb-chip${filter === key ? ' active' : ''}`} onClick={() => setFilter(key)}>
						{label}
					</button>
				))}
			</div>

			{filtered.length === 0 ? (
				<div className="cb-empty">
					<div className="cb-empty-ic">
						<Users size={24} aria-hidden />
					</div>
					<strong style={{fontSize: '15.5px'}}>No profiles in this filter</strong>
					<span style={{fontSize: '13px', color: 'var(--fg-2)'}}>Switch back to all profiles or create a new one.</span>
					<button type="button" className="cb-btn-tonal" onClick={() => setFilter('all')}>
						Show all profiles
					</button>
				</div>
			) : (
				<div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
					{filtered.map(p => {
						const isActive = p.id === activeProfileId
						const isPinned = pinnedIds.includes(p.id)
						return (
							<div key={p.id} className="cb-card" style={{...(isActive ? {borderColor: 'var(--accent)', background: 'var(--acc-soft)'} : {}), ...(p.hidden ? {opacity: 0.65} : {})}}>
								<div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
									<div className="cb-set-cat-ic" style={isActive ? {background: 'var(--accent)', color: 'var(--ink)'} : undefined}>
										<ProfileIcon icon={p.icon} size={18} />
									</div>
									<div style={{flex: 1, minWidth: 0}}>
										<div style={{fontSize: '15px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap'}}>
											<span>{p.name}</span>
											{isActive ? (
												<span className="cb-badge running">
													<Check size={13} aria-hidden /> Active
												</span>
											) : null}
										</div>
										<div style={{fontSize: '12.5px', color: 'var(--fg-2)', marginTop: '2px'}}>
											{p.res} · {p.codec}
										</div>
									</div>
									<button type="button" className={`cb-ic-btn${isPinned ? ' on' : ''}`} aria-label={isPinned ? `Unpin ${p.name}` : `Pin ${p.name}`} aria-pressed={isPinned} onClick={() => onTogglePin(p.id)}>
										<Pin size={18} aria-hidden />
									</button>
								</div>

								<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px'}}>
									<div style={{display: 'flex', gap: '8px'}}>
										{!isActive ? (
											<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => onActivate(p.id)}>
												Use
											</button>
										) : null}
										<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => onEdit(p)}>
											Edit
										</button>
									</div>
									<div style={{display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: 'var(--fg-2)'}}>
										<span>{p.hidden ? 'Hidden' : 'Visible'}</span>
										<button type="button" role="switch" aria-checked={!p.hidden} aria-label={`Show ${p.name} in profile list`} className={`cb-sw${!p.hidden ? ' on' : ''}`} onClick={() => onToggleHidden(p.id)}>
											<span className="cb-sw-track">
												<span className="cb-sw-thumb" />
											</span>
										</button>
									</div>
								</div>
							</div>
						)
					})}
				</div>
			)}
		</div>
	)
})
