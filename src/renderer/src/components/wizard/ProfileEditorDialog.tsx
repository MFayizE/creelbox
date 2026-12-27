import {lazy, Suspense, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {useAppStore} from '../../store/useAppStore.js'
import {useDownloadHomeView} from '../../store/downloadHomeView.js'
import {Spinner} from '../ui/spinner.js'
import type {ProfileEditorState} from './useProfileEditor.js'
import {usePinnedProfiles} from './usePinnedProfiles.js'

const DownloadProfileEditor = lazy(() => import('./DownloadProfileEditor.js').then(module => ({default: module.DownloadProfileEditor})))

// The editor over whatever screen asked for it, so nothing on that screen is
// left behind. Closed it reads nothing from the store.
export function ProfileEditorDialog({editor}: {editor: ProfileEditorState}): ReactNode {
	return editor.editorOpen ? <OpenProfileEditor editor={editor} /> : null
}

function OpenProfileEditor({editor}: {editor: ProfileEditorState}): ReactNode {
	const {t} = useTranslation()
	const view = useDownloadHomeView()
	const nativeAudioPreference = useAppStore(state => state.settings?.common?.nativeAudioPreference)
	const hdrPreference = useAppStore(state => state.settings?.common?.hdrPreference)
	const pins = usePinnedProfiles()
	const sessionId = editor.editorSessionId
	return (
		<Suspense
			fallback={
				<output className="fixed inset-0 z-50 grid place-items-center bg-background/35" aria-label={t('wizard.formats.loadingAria')}>
					<Spinner className="size-5 text-selected-foreground" aria-hidden />
				</output>
			}
		>
			<DownloadProfileEditor
				key={sessionId}
				commonPaths={view.commonPaths}
				globalDestination={view.globalDestinationRoot}
				globalNativeAudioPreference={nativeAudioPreference}
				globalHdrSetting={hdrPreference}
				initialProfile={editor.editingProfile}
				onChangeGlobalDestination={() => view.chooseWizardFolder()}
				open={editor.editorOpen}
				onOpenChange={open => editor.setSessionOpen(sessionId, open)}
				onSave={async profile => {
					// A failed write resolves false, already rolled back: rejecting keeps
					// the editor open with its draft and its save error.
					if (!(await view.saveDownloadProfile(profile))) throw new Error('Profile settings were not saved')
				}}
				resetProfile={editor.editorResetProfile}
				pinned={editor.editingProfile ? pins.isPinned(editor.editingProfile.id) : pins.count < 5}
				onTogglePinned={pins.toggle}
				onPinCreated={id => {
					if (!pins.isPinned(id)) pins.toggle(id)
				}}
			/>
		</Suspense>
	)
}
