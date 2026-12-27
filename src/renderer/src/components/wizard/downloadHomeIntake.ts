import {useEffect} from 'react'
import {useTranslation} from 'react-i18next'
import {notify} from '@renderer/lib/notify.js'
import {useAppStore} from '../../store/useAppStore.js'
import {canApplyCopiedLink, resolveCopiedLink} from './clipboardIntake.js'

// The copied link reaches the URL field once the Download tab is idle: it
// fills an empty field, and a link that would replace what is already there is
// handed to `onOffer` instead: the deck shows it and waits. Nothing the user
// typed is ever taken away, so there is nothing to undo.
export function useCopiedLinkIntake({downloadTabActive, setWizardUrl, onOffer}: {downloadTabActive: boolean; setWizardUrl: (url: string) => void; onOffer: (url: string) => void}): void {
	const {t} = useTranslation()
	const copiedLink = useAppStore(state => state.copiedLink)
	const formatsLoading = useAppStore(state => state.formatsLoading)

	useEffect(() => {
		if (copiedLink === null || !canApplyCopiedLink({downloadTabActive, formatsLoading})) return
		useAppStore.setState({copiedLink: null})
		const action = resolveCopiedLink(copiedLink.url, useAppStore.getState().wizardUrl)
		if (action.kind === 'none') return
		if (action.kind === 'replace') {
			onOffer(copiedLink.url)
			return
		}
		setWizardUrl(action.url)
		notify.clipboard(copiedLink.from === 'link' ? t('wizard.url.openedLink.added') : t('wizard.url.clipboard.autofilledLink'))
	}, [copiedLink, downloadTabActive, formatsLoading, onOffer, setWizardUrl, t])
}
