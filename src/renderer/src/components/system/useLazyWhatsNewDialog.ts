import {useEffect, useState} from 'react'
import {useShallow} from 'zustand/react/shallow'
import {RELEASES_URL} from '@shared/constants.js'
import type {ReleaseNotesDigest} from '@shared/releaseNotes.js'
import {useAppStore} from '../../store/useAppStore.js'
import {openLink} from '@renderer/lib/hostActions.js'

interface WhatsNewDialogState {
	open: boolean
	digest: ReleaseNotesDigest | null
	close: () => void
	openFullNotes: () => void
}

interface UseLazyWhatsNewDialogOptions {
	startupReady?: boolean
}

/**
 * Loads `CHANGELOG.md?raw` and the markdown parser (`marked` via `@shared/releaseNotes`)
 * only when launch count + version indicate the What's New dialog might actually open.
 */
export function useLazyWhatsNewDialog(options: UseLazyWhatsNewDialogOptions = {}): WhatsNewDialogState {
	const startupReady = options.startupReady ?? true
	const [dismissedVersion, setDismissedVersion] = useState<string | null>(null)
	const [loadedDigest, setLoadedDigest] = useState<{key: string; open: boolean; digest: ReleaseNotesDigest | null} | null>(null)
	const {initialized, settings, markReleaseNotesShown} = useAppStore(useShallow(state => ({initialized: state.initialized, settings: state.settings, markReleaseNotesShown: state.markReleaseNotesShown})))
	const appVersion = window.appVersion
	const common = settings?.common
	const lastShownVersion = common?.lastReleaseNotesVersionShown
	const launchCount = common?.launchCount
	const mightShow = Boolean(initialized && common && startupReady && (launchCount ?? 1) > 1 && lastShownVersion !== appVersion)
	const cacheKey = `${appVersion}:${lastShownVersion ?? ''}`

	useEffect(() => {
		if (!mightShow) return
		let cancelled = false
		void Promise.all([import('../../../../../CHANGELOG.md?raw'), import('@shared/releaseNotes.js')]).then(([{default: changelogText}, {releaseNotesSince, shouldShowWhatsNew}]) => {
			if (cancelled) return
			const digest = releaseNotesSince(changelogText, {appVersion, lastShownVersion})
			const open = shouldShowWhatsNew({appVersion, lastShownVersion, launchCount, notes: digest})
			setLoadedDigest({key: cacheKey, open, digest})
		})
		return () => {
			cancelled = true
		}
	}, [mightShow, cacheKey, appVersion, lastShownVersion, launchCount])

	const current = loadedDigest?.key === cacheKey ? loadedDigest : null
	const digest = current?.digest ?? null
	const dialogOpen = Boolean(mightShow && current?.open && digest && digest.version !== dismissedVersion)

	function close(): void {
		if (!digest) return
		setDismissedVersion(digest.version)
		void markReleaseNotesShown(digest.version)
	}

	function openFullNotes(): void {
		if (!digest) return
		void openLink(`${RELEASES_URL}/tag/v${digest.version}`)
	}

	return {open: dialogOpen, digest, close, openFullNotes}
}
