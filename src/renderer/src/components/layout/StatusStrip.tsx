import {useState, type ReactNode} from 'react'
import {ArrowDownToLine} from 'lucide-react'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {cn} from '@renderer/lib/utils.js'
import {resolveActiveDownloadProfile} from '@shared/downloadProfiles.js'
import {profileDisplayName} from '@renderer/lib/profileName.js'
import {Button} from '../ui/button.js'
import {Popover, PopoverTrigger} from '../ui/popover.js'
import {ProfilePickerMenu} from '../wizard/ProfilePicker.js'
import {buildDownloadProfileActionModel} from '../wizard/downloadProfileActions.js'
import {ProfileEditorDialog} from '../wizard/ProfileEditorDialog.js'
import {useProfileEditor} from '../wizard/useProfileEditor.js'
import {useAppStore} from '../../store/useAppStore.js'
import {useUpdateStore} from '../../store/updateStore.js'
import {queueGroupCounts} from '../queue/queueFiltering.js'

// The work column's foot: what the app is doing, without having to look at the
// queue.
//
// Its right-hand end names the profile in force and the build, as the design
// sheet does.
//
// The sheet also puts total throughput, the yt-dlp and FFmpeg versions and
// free disk space there. None of those four are things the renderer can work
// out today: it is sent queue snapshots, never the progress events that carry
// `speedBps`, and no channel reports binary versions or disk space at all.
// Each needs main-process plumbing that has nothing to do with layout, so they
// are a follow-up rather than a stub -- this strip shows only figures that are
// genuinely known.
export function StatusStrip({className}: {className?: string}): ReactNode {
	const {t} = useTranslation()
	const profileName = useAppStore(state => profileDisplayName(resolveActiveDownloadProfile(state.settings?.profiles).profile))
	const profilesPrefs = useAppStore(state => state.settings?.profiles)
	const setActiveDownloadProfile = useAppStore(state => state.setActiveDownloadProfile)
	const removeDownloadProfile = useAppStore(state => state.removeDownloadProfile)
	const openHomeTab = useAppStore(state => state.openHomeTab)
	const profiles = buildDownloadProfileActionModel(profilesPrefs)
	const editor = useProfileEditor({profilesPrefs, removeDownloadProfile})
	const [menuOpen, setMenuOpen] = useState(false)
	const {dismissedUpdate, reopenUpdate} = useUpdateStore(useShallow(state => ({dismissedUpdate: state.status.kind === 'available' && state.bannerInfo === null ? state.status.info : null, reopenUpdate: state.reopen})))
	// Select only primitive status counts so high-frequency progress ticks on running rows
	// do not re-render StatusStrip until a row actually changes status or count.
	const {active, paused, done, error} = useAppStore(useShallow(state => queueGroupCounts(state.queue)))

	const idle = active === 0 && paused === 0

	return (
		<footer className={cn('console-status flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-t border-border px-3 py-1.5 text-xs sm:px-4', className)} data-testid="console-status-strip">
			<span className="flex min-w-0 items-center gap-2">
				<span className={cn('console-status-dot size-[7px] shrink-0 rounded-full', idle && 'console-status-dot-idle')} aria-hidden />
				<span className="tabular-nums" data-testid="console-status-summary">
					{t('queue.summaryBar', {active, paused, done, error})}
				</span>
			</span>
			{/* The profile in force is also where you change it: the status bar is
			    on screen wherever you are, which is the one place a switch is always
			    a click away. */}
			<span className="ms-auto flex min-w-0 items-center gap-2.5 sm:gap-4">
				<Popover open={menuOpen} onOpenChange={setMenuOpen}>
					<PopoverTrigger
						render={
							<Button type="button" variant="ghost" size="sm" className="h-auto max-w-44 truncate px-1.5 py-0.5 text-xs font-normal text-foreground sm:max-w-none" aria-description={t('queue.statusStrip.switchProfile', {name: profileName})} data-testid="console-status-profile">
								{t('queue.statusStrip.profile', {name: profileName})}
							</Button>
						}
					/>
					<ProfilePickerMenu
						layout="list"
						options={profiles.options}
						editProfile={profiles.activeProfile}
						onClose={() => setMenuOpen(false)}
						onPickProfile={ref => void setActiveDownloadProfile(ref)}
						onEditProfile={editor.openEditor}
						onNewProfile={() => editor.openEditor(null)}
						onManageProfiles={() => openHomeTab('profiles')}
						testIdPrefix="status"
					/>
				</Popover>
				{dismissedUpdate ? (
					<Button type="button" variant="ghost" size="xs" onClick={reopenUpdate} className="h-auto shrink-0 gap-1 px-1.5 py-0.5 text-xs font-medium text-selected-foreground" data-testid="console-status-update">
						<ArrowDownToLine className="size-3" aria-hidden />
						{t('update.availablePill', {version: dismissedUpdate.version})}
					</Button>
				) : null}
				<span className="shrink-0 whitespace-nowrap tabular-nums" data-testid="console-status-version">
					{t('queue.statusStrip.build', {version: window.appVersion})}
				</span>
			</span>
			<ProfileEditorDialog editor={editor} />
		</footer>
	)
}
