import type {ReactNode} from 'react'
import type {DetectedExploreLink} from '../bridge/androidExplorePlugin.js'
import {BottomSheet} from './BottomSheet.js'

interface DetectedLinksSheetProps {
	open: boolean
	links: readonly DetectedExploreLink[]
	onPull: (link: DetectedExploreLink) => void
	onClose: () => void
}

/** The videos that Explore found on the page, behind "N found". */
export function DetectedLinksSheet({open, links, onPull, onClose}: DetectedLinksSheetProps): ReactNode {
	return (
		<BottomSheet open={open} title={`Detected on Page (${links.length})`} onClose={onClose}>
			{links.length > 0 ? (
				links.map(link => (
					<div key={link.url} className="cb-card" style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '12px 14px'}}>
						<div style={{minWidth: 0, flex: 1}}>
							<div style={{fontSize: '13.5px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{link.title}</div>
							<div style={{fontSize: '12px', color: 'var(--fg-2)', marginTop: '2px'}}>{link.site}</div>
						</div>
						<button
							type="button"
							className="cb-btn-cta cb-btn-sm"
							onClick={() => {
								onClose()
								onPull(link)
							}}
						>
							Pull
						</button>
					</div>
				))
			) : (
				<div className="cb-empty">
					<strong style={{fontSize: '15px'}}>No video links detected yet</strong>
					<span style={{fontSize: '13px', color: 'var(--fg-2)'}}>Scroll or open a video page in Explore and Creelbox will detect playable links automatically.</span>
				</div>
			)}
		</BottomSheet>
	)
}
