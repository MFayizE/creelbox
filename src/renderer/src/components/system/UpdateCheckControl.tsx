import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {RefreshCw} from 'lucide-react'
import {cn} from '@renderer/lib/utils.js'
import {useUpdateStore} from '../../store/updateStore.js'
import {Button} from '../ui/button.js'
import {Spinner} from '../ui/spinner.js'
import {UpdateActions} from './UpdateActions.js'
import {resolveBannerCopy} from './updateBannerAction.js'

interface UpdateCheckControlProps {
	className?: string
}

// Compact manual check + live status control shared by Settings → About and AboutDialog.
export function UpdateCheckControl({className}: UpdateCheckControlProps): ReactNode {
	const {t} = useTranslation()
	const {status, progress, installing, error, check, install, download} = useUpdateStore(useShallow(state => ({status: state.status, progress: state.progress, installing: state.installing, error: state.error, check: state.check, install: state.install, download: state.download})))

	const available = status.kind === 'available' ? status.info : null
	const checking = status.kind === 'checking'
	const failed = error !== null || status.kind === 'error'

	function statusLabel(): string | null {
		if (error) return `${t('update.installFailed')}: ${error}`
		if (available) return t(resolveBannerCopy(available, window.platform).messageKey, {version: available.version, currentVersion: available.currentVersion})
		if (status.kind === 'upToDate') return t('update.upToDate')
		if (status.kind === 'error') return t('update.checkFailed')
		return null
	}

	const label = statusLabel()

	return (
		<div className={cn('flex min-w-0 flex-wrap items-center gap-2', className)} data-testid="update-check-control">
			<span role="status" className={cn('text-xs wrap-anywhere empty:hidden', failed ? 'text-destructive' : available ? 'text-selected-foreground font-medium' : 'text-muted-foreground')}>
				{label}
			</span>
			{available ? (
				<UpdateActions info={available} installing={installing} installError={error} progress={progress} primary="glow" onInstall={install} onDownload={download} />
			) : (
				<Button type="button" variant="outline" size="sm" onClick={() => void check()} disabled={checking || installing} data-testid="btn-check-updates">
					{checking ? <Spinner data-icon="inline-start" /> : <RefreshCw data-icon="inline-start" aria-hidden />}
					{checking ? t('update.checking') : t('update.checkForUpdates')}
				</Button>
			)}
		</div>
	)
}
