import type {ReactNode} from 'react'
import {X} from 'lucide-react'
import {useTranslation} from 'react-i18next'
import type {UpdateAvailablePayload} from '@shared/types.js'
import type {UpdateProgressPayload} from '@shared/updaterTypes.js'
import {Button} from '../ui/button.js'
import {UpdateActions} from './UpdateActions.js'
import {resolveBannerCopy, updatePercent} from './updateBannerAction.js'

interface Props {
	info: UpdateAvailablePayload
	installing: boolean
	installError: string | null
	progress?: UpdateProgressPayload | null
	onInstall: () => void
	onDownload: () => void
	onDismiss: () => void
}

export function UpdateBanner({info, installing, installError, progress = null, onInstall, onDownload, onDismiss}: Props): ReactNode {
	const {t} = useTranslation()
	const percent = updatePercent(progress)

	return (
		<div className="banner-slide-in relative flex min-h-9 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-border bg-primary/12 px-4 py-1" data-testid="update-banner">
			<span role={installError ? 'alert' : undefined} className="min-w-0 grow basis-64 text-sm wrap-anywhere text-foreground/80" data-testid="update-banner-message">
				{installError ? (
					<span className="text-destructive font-medium">
						{t('update.installFailed')}: {installError}
					</span>
				) : (
					t(resolveBannerCopy(info, window.platform).messageKey, {version: info.version, currentVersion: info.currentVersion})
				)}
			</span>

			<div className="ms-auto flex max-w-full min-w-0 flex-wrap items-center justify-end gap-2">
				<UpdateActions info={info} installing={installing} installError={installError} progress={progress} onInstall={onInstall} onDownload={onDownload} />
				<Button type="button" variant="ghost" size="icon-xs" onClick={onDismiss} aria-label={t('update.dismiss')}>
					<X aria-hidden />
				</Button>
			</div>

			{installing && percent !== null ? (
				<div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-primary/20" data-testid="update-banner-progress">
					<div className="h-full bg-primary transition-[width] duration-150" style={{width: `${percent}%`}} />
				</div>
			) : null}
		</div>
	)
}
