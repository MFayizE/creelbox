import type {ReactNode} from 'react'
import {Compass, Inbox, Link2, Users} from 'lucide-react'
import {triggerLightHaptic} from '../bridge/capacitorRuntime.js'

export type AndroidTab = 'pull' | 'explore' | 'downloads' | 'profiles'

const TABS = [
	['pull', 'Pull', Link2],
	['explore', 'Explore', Compass],
	['downloads', 'Downloads', Inbox],
	['profiles', 'Profiles', Users]
] as const

interface BottomNavProps {
	/** Null while another screen lies over the tabs. */
	current: AndroidTab | null
	showExplore: boolean
	downloadsBadge: number
	inert: boolean
	onSelect: (tab: AndroidTab) => void
}

export function BottomNav({current, showExplore, downloadsBadge, inert, onSelect}: BottomNavProps): ReactNode {
	const tabs = TABS.filter(([id]) => id !== 'explore' || showExplore)
	return (
		<nav className="cb-nav" inert={inert || undefined} style={{gridTemplateColumns: `repeat(${tabs.length}, 1fr)`}} aria-label="Primary navigation">
			{tabs.map(([id, label, Icon]) => {
				const active = current === id
				const badge = id === 'downloads' ? downloadsBadge : 0
				return (
					<button
						key={id}
						type="button"
						className={`cb-nav-item${active ? ' active' : ''}`}
						aria-current={active ? 'page' : undefined}
						onClick={() => {
							onSelect(id)
							void triggerLightHaptic()
						}}
					>
						<span className="cb-nav-pill">
							<Icon size={20} aria-hidden />
							{badge > 0 ? <span className="cb-nav-badge cb-num">{badge}</span> : null}
						</span>
						<span className="cb-nav-lbl">{label}</span>
					</button>
				)
			})}
		</nav>
	)
}
