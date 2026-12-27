import type {ReactNode} from 'react'
import {AlertCircle, Trash2} from 'lucide-react'
import {folderLabel} from '../bridge/savePreferences.js'
import {RES_TO_TIER} from './androidStorage.js'
import {BottomSheet} from './BottomSheet.js'
import {isOwnProfile, type Profiles} from './useProfiles.js'

interface ProfileEditorSheetProps {
	editor: Pick<Profiles, 'draft' | 'draftError' | 'changeDraft' | 'closeDraft' | 'saveDraft' | 'deleteDraft'>
	saveFolderLabel: string
}

export function ProfileEditorSheet({editor, saveFolderLabel}: ProfileEditorSheetProps): ReactNode {
	const {draft, draftError, changeDraft, closeDraft, saveDraft, deleteDraft} = editor
	return (
		<BottomSheet
			open={draft !== null}
			title={draft?.isNew ? 'New Profile' : `Edit ${draft?.name ?? 'Profile'}`}
			onClose={closeDraft}
			footer={
				<>
					<button type="button" className="cb-btn-tonal" style={{flex: 1}} onClick={closeDraft}>
						Cancel
					</button>
					<button type="button" className="cb-btn-cta" style={{flex: 1.4}} onClick={saveDraft}>
						Save Profile
					</button>
				</>
			}
		>
			{draft ? (
				<>
					<div>
						<label htmlFor="cb-pe-name" style={{fontSize: '12.5px', fontWeight: 700, color: 'var(--fg-2)', display: 'block', marginBottom: '6px'}}>
							Profile name
						</label>
						<input
							id="cb-pe-name"
							type="text"
							value={draft.name}
							onChange={e => changeDraft({name: e.target.value})}
							style={{width: '100%', minHeight: '48px', borderRadius: '13px', border: `1px solid ${draftError ? 'var(--err)' : 'var(--border-med)'}`, background: 'var(--input)', color: 'var(--fg)', padding: '0 14px', fontFamily: 'inherit', fontSize: '15px', fontWeight: 700}}
						/>
						{draftError ? (
							<div role="alert" style={{fontSize: '12.5px', fontWeight: 600, color: 'var(--err)', marginTop: '6px', display: 'flex', alignItems: 'center', gap: '6px'}}>
								<AlertCircle size={14} aria-hidden />
								<span>{draftError}</span>
							</div>
						) : null}
					</div>

					{draft.tier === 'audio' ? null : (
						<>
							<div className="cb-sec-row">
								<span>Codec</span>
							</div>
							<div role="group" aria-label="Codec" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px'}}>
								<button type="button" aria-pressed={draft.opt === 'best'} className={`cb-btn-tonal cb-btn-sm${draft.opt === 'best' ? ' on' : ''}`} onClick={() => changeDraft({opt: 'best'})}>
									Best quality
								</button>
								<button type="button" aria-pressed={draft.opt === 'tv'} className={`cb-btn-tonal cb-btn-sm${draft.opt === 'tv' ? ' on' : ''}`} onClick={() => changeDraft({opt: 'tv'})}>
									Smart TV H.264
								</button>
							</div>
						</>
					)}

					<div className="cb-sec-row">
						<span>Resolution</span>
					</div>
					<div role="group" aria-label="Resolution" style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px'}}>
						{Object.keys(RES_TO_TIER).map(res => (
							<button key={res} type="button" aria-pressed={draft.res === res} className={`cb-btn-tonal cb-btn-sm${draft.res === res ? ' on' : ''}`} onClick={() => changeDraft({res, tier: RES_TO_TIER[res]})}>
								{res}
							</button>
						))}
					</div>

					<div className="cb-card" style={{background: 'var(--surf-2)', gap: '4px'}}>
						<span style={{fontSize: '12px', color: 'var(--fg-2)'}}>Save folder</span>
						<span className="cb-mono" style={{fontSize: '12px', color: 'var(--acc-fg)'}}>
							{folderLabel(saveFolderLabel, draft.name.trim())}
						</span>
					</div>

					{!draft.isNew && isOwnProfile(draft.id) ? (
						<button type="button" className="cb-btn-tonal danger" onClick={deleteDraft}>
							<Trash2 size={16} aria-hidden />
							<span>Delete profile</span>
						</button>
					) : null}
				</>
			) : null}
		</BottomSheet>
	)
}
