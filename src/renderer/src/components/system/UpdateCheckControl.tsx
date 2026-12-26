import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {ArrowDownToLine, RefreshCw} from 'lucide-react'
import {cn} from '@renderer/lib/utils.js'
import {useUpdateStore} from '../../store/updateStore.js'
import {Button} from '../ui/button.js'
import {Spinner} from '../ui/spinner.js'
import {resolveAction} from './updateBannerAction.js'

interface UpdateCheckControlProps {
	className?: string
}

// Compact manual check + live status control shared by Settings → About and AboutDialog.
export function UpdateCheckControl({className}: UpdateCheckControlProps): ReactNode {
	const {t} = useTranslation()
	const {status, progress, installing, error, check, install, download} = useUpdateStore(useShallow(state => ({status: state.status, progress: state.progress, installing: state.installing, error: state.error, check: state.check, install: state.install, download: state.download})))

	const available = status.kind === 'available' ? status.info : null
	const action = available ? resolveAction(available.installChannel, window.platform, available.homebrewAvailable, available.macSelfUpdateAvailable) : null
	const roundedPercent = progress && progress.percent > 0 ? Math.min(100, Math.round(progress.percent)) : null
	const statusLabel = error
		? `${t('update.installFailed')}: ${error}`
		: available
			? t('update.message.generic', {version: available.version, currentVersion: available.currentVersion})
			: status.kind === 'checking'
				? t('update.checking')
				: status.kind === 'upToDate'
					? t('update.upToDate')
					: status.kind === 'error'
						? t('update.checkFailed')
						: null

	return (
		<div className={cn('flex flex-wrap items-center gap-2', className)} data-testid="update-check-control">
			{statusLabel ? <span className={cn('text-xs', error || status.kind === 'error' ? 'text-destructive' : available ? 'text-selected-foreground font-medium' : 'text-muted-foreground')}>{statusLabel}</span> : null}
			{available && action?.kind === 'install' ? (
				<Button type="button" variant="glow" size="sm" onClick={install} disabled={installing} data-testid="update-check-install">
					{installing ? <Spinner data-icon="inline-start" /> : <ArrowDownToLine data-icon="inline-start" aria-hidden />}
					{installing ? (roundedPercent !== null && roundedPercent < 100 ? t('update.downloadingPercent', {percent: roundedPercent}) : t('update.downloading')) : error ? t('update.retry') : t('update.install')}
				</Button>
			) : available && action?.kind === 'download' ? (
				<Button type="button" variant="outline" size="sm" onClick={download} data-testid="update-check-download">
					{t('update.download')}
				</Button>
			) : (
				<Button type="button" variant="outline" size="sm" onClick={() => void check()} disabled={status.kind === 'checking' || installing} data-testid="btn-check-updates">
					{status.kind === 'checking' ? <Spinner data-icon="inline-start" /> : <RefreshCw data-icon="inline-start" aria-hidden />}
					{status.kind === 'checking' ? t('update.checking') : t('update.checkForUpdates')}
				</Button>
			)}
		</div>
	)
}
