import type {ReactNode} from 'react'
import {Moon, Plus, Search, Settings, Sun} from 'lucide-react'
import type {AndroidTab} from './BottomNav.js'
import {CreelboxMark} from './CreelboxMark.js'

interface TopBarProps {
	tab: Exclude<AndroidTab, 'explore'>
	dark: boolean
	searchOpen: boolean
	onToggleSearch: () => void
	onNewProfile: () => void
	onToggleTheme: () => void
	onOpenSettings: () => void
}

const TITLES = {pull: 'Creelbox', downloads: 'Downloads', profiles: 'Profiles'} as const

export function TopBar({tab, dark, searchOpen, onToggleSearch, onNewProfile, onToggleTheme, onOpenSettings}: TopBarProps): ReactNode {
	return (
		<header className="cb-topbar">
			<div className="cb-tb-left">
				{tab === 'pull' ? <CreelboxMark dark={dark} /> : null}
				<h1 className="cb-tb-title" style={{margin: 0}}>
					{TITLES[tab]}
				</h1>
			</div>
			<div className="cb-tb-right">
				{tab === 'downloads' ? (
					<button type="button" className={`cb-ic-btn${searchOpen ? ' on' : ''}`} aria-label={searchOpen ? 'Close search' : 'Search downloads'} onClick={onToggleSearch}>
						<Search size={20} aria-hidden />
					</button>
				) : null}
				{tab === 'profiles' ? (
					<button type="button" className="cb-btn-cta cb-btn-sm" onClick={onNewProfile}>
						<Plus size={16} aria-hidden />
						<span>New</span>
					</button>
				) : null}
				<button type="button" className="cb-ic-btn" aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`} onClick={onToggleTheme}>
					{dark ? <Sun size={20} aria-hidden /> : <Moon size={20} aria-hidden />}
				</button>
				<button type="button" className="cb-ic-btn" aria-label="Open Settings" onClick={onOpenSettings}>
					<Settings size={20} aria-hidden />
				</button>
			</div>
		</header>
	)
}
