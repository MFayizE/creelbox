import {memo, type ReactNode} from 'react'
import {Settings, ShieldCheck, ShieldOff, X} from 'lucide-react'
import type {ExploreTabsState} from '@shared/types.js'
import {BottomSheet} from './BottomSheet.js'

interface ExploreTabsSheetProps {
	open: boolean
	tabsState: ExploreTabsState
	adBlockOn: boolean
	onClose: () => void
	onToggleAdBlock: (enabled: boolean) => void
	onOpenSettings: () => void
}

/** The open tabs of Explore, and what its bar has no room for on a phone. */
export const ExploreTabsSheet = memo(function ExploreTabsSheet({open, tabsState, adBlockOn, onClose, onToggleAdBlock, onOpenSettings}: ExploreTabsSheetProps): ReactNode {
	return (
		<BottomSheet
			open={open}
			title={`Explore Tabs (${tabsState.tabs.length})`}
			onClose={onClose}
			footer={
				<button
					type="button"
					className="cb-btn-cta"
					style={{width: '100%'}}
					onClick={() => {
						void window.appApi.explore.tabCommand({kind: 'open'})
						onClose()
					}}
				>
					+ New Tab
				</button>
			}
		>
			{tabsState.tabs.map(t => (
				<div key={t.id} style={{display: 'flex', gap: '8px', alignItems: 'center'}}>
					<button
						type="button"
						className={`cb-btn-tonal${t.id === tabsState.activeTabId ? ' on' : ''}`}
						style={{justifyContent: 'space-between', flex: 1, minWidth: 0}}
						onClick={() => {
							void window.appApi.explore.tabCommand({kind: 'select', tabId: t.id})
							onClose()
						}}
					>
						<span style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{t.title || 'New page'}</span>
						<span style={{fontSize: '12px', opacity: 0.78}}>{t.atHome ? 'Home' : 'Web'}</span>
					</button>
					{tabsState.tabs.length > 1 ? (
						<button type="button" className="cb-ic-btn" aria-label={`Close tab ${t.title || 'New page'}`} onClick={() => void window.appApi.explore.tabCommand({kind: 'close', tabId: t.id})}>
							<X size={18} aria-hidden />
						</button>
					) : null}
				</div>
			))}
			<div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', borderTop: '1px solid var(--border)', paddingTop: '14px'}}>
				<button type="button" className={`cb-btn-tonal cb-btn-sm${adBlockOn ? ' on' : ''}`} aria-pressed={adBlockOn} onClick={() => onToggleAdBlock(!adBlockOn)}>
					{adBlockOn ? <ShieldCheck size={16} aria-hidden /> : <ShieldOff size={16} aria-hidden />}
					<span>Ad blocker</span>
				</button>
				<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={onOpenSettings}>
					<Settings size={16} aria-hidden />
					<span>Settings</span>
				</button>
			</div>
		</BottomSheet>
	)
})
