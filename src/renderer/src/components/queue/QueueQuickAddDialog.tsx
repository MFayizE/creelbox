import {useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {Plus} from 'lucide-react'

import {useAppStore} from '../../store/useAppStore.js'
import {Button} from '../ui/button.js'
import {Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle} from '../ui/dialog.js'
import {Input} from '../ui/input.js'
import {Label} from '../ui/label.js'
import {Popover, PopoverTrigger} from '../ui/popover.js'
import {ProfilePickerMenu} from '../wizard/ProfilePicker.js'
import {buildDownloadProfileActionModel} from '../wizard/downloadProfileActions.js'
import {useProfileDisplayName} from '@renderer/lib/profileName.js'
import {ProfileEditorDialog} from '../wizard/ProfileEditorDialog.js'
import {useProfileEditor} from '../wizard/useProfileEditor.js'

/**
 * Putting one address in the queue without leaving the queue.
 *
 * The URL screen is still where a download is set up in full -- this is for
 * the link already on your clipboard. It uses the profile in force rather than
 * one chosen for this download alone, because that is what governs every quick
 * download in the app; the switcher here is the same one the status bar has,
 * so changing it changes it everywhere, as it does there.
 */
function isWebAddress(value: string): boolean {
	try {
		const parsed = new URL(value)
		return parsed.protocol === 'http:' || parsed.protocol === 'https:'
	} catch {
		return false
	}
}

export function QueueQuickAddDialog({open, onOpenChange}: {open: boolean; onOpenChange: (open: boolean) => void}): ReactNode {
	const {t} = useTranslation()
	const [url, setUrl] = useState('')
	const [menuOpen, setMenuOpen] = useState(false)
	const [adding, setAdding] = useState(false)
	const quickDownload = useAppStore(state => state.quickDownload)
	const setActiveDownloadProfile = useAppStore(state => state.setActiveDownloadProfile)
	const profilesPrefs = useAppStore(state => state.settings?.profiles)
	const removeDownloadProfile = useAppStore(state => state.removeDownloadProfile)
	const profiles = buildDownloadProfileActionModel(profilesPrefs)
	const editor = useProfileEditor({profilesPrefs, removeDownloadProfile})
	const profileName = useProfileDisplayName()(profiles.activeProfile)

	// Only that it is a web address: what it points at is the probe's business,
	// and refusing a link the app could have handled would be worse than trying.
	const trimmed = url.trim()
	const queueable = isWebAddress(trimmed)

	// A link that was not added stays in the field, and the dialog stays open
	// beside the message that says so.
	async function queue(): Promise<void> {
		if (!queueable || adding) return
		setAdding(true)
		const outcome = await quickDownload({url: trimmed, entry: 'downloads'}).finally(() => setAdding(false))
		if (outcome === 'not-added') return
		if (outcome === 'placed') setUrl('')
		onOpenChange(false)
	}

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[32.5rem]" data-testid="queue-quick-add">
				<DialogHeader>
					<DialogTitle>{t('queue.quickAdd.title')}</DialogTitle>
					<DialogDescription>{t('queue.quickAdd.description')}</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col gap-3">
					<div className="flex flex-col gap-1.5">
						<Label htmlFor="queue-quick-add-url">{t('queue.quickAdd.urlLabel')}</Label>
						<Input
							id="queue-quick-add-url"
							value={url}
							spellCheck={false}
							placeholder={t('queue.quickAdd.placeholder')}
							onChange={event => setUrl(event.target.value)}
							onKeyDown={event => {
								if (event.key === 'Enter') void queue()
							}}
							data-testid="queue-quick-add-url"
						/>
					</div>

					<div className="flex flex-col gap-1.5">
						<span className="text-caption font-medium text-muted-foreground">{t('queue.quickAdd.profileLabel')}</span>
						<Popover open={menuOpen} onOpenChange={setMenuOpen}>
							<PopoverTrigger
								render={
									<Button type="button" variant="outline" size="sm" className="justify-start" data-testid="queue-quick-add-profile">
										{profileName}
									</Button>
								}
							/>
							<ProfilePickerMenu layout="list" options={profiles.options} editProfile={profiles.activeProfile} onClose={() => setMenuOpen(false)} onPickProfile={ref => void setActiveDownloadProfile(ref)} onEditProfile={editor.openEditor} onNewProfile={() => editor.openEditor(null)} testIdPrefix="quick-add" />
						</Popover>
					</div>
				</div>

				<DialogFooter>
					<Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)} data-testid="queue-quick-add-cancel">
						{t('queue.quickAdd.cancel')}
					</Button>
					<Button type="button" variant="glow" size="sm" disabled={!queueable || adding} focusableWhenDisabled onClick={() => void queue()} data-testid="queue-quick-add-confirm">
						<Plus aria-hidden />
						{t('queue.quickAdd.confirm')}
					</Button>
				</DialogFooter>
				<ProfileEditorDialog editor={editor} />
			</DialogContent>
		</Dialog>
	)
}
