import type {ReactNode} from 'react'
import {Copy, CopyCheck, X} from 'lucide-react'
import {useTranslation} from 'react-i18next'
import type {UpdateAvailablePayload} from '@shared/types.js'
import type {UpdateProgressPayload} from '@shared/updaterTypes.js'
import {Button} from '../ui/button.js'
import {ButtonGroup} from '../ui/button-group.js'
import {Spinner} from '../ui/spinner.js'
import {resolveAction, resolveBannerCopy} from './updateBannerAction.js'
import {useCopyFeedback} from '../shared/useCopyFeedback.js'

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
	const action = resolveAction(info.installChannel, window.platform, info.homebrewAvailable, info.macSelfUpdateAvailable, info.appImageSelfUpdateAvailable)
	const copy = resolveBannerCopy(info, window.platform)
	const {copied, markCopied} = useCopyFeedback(2_000)

	async function handleCopy(cmd: string): Promise<void> {
		await navigator.clipboard.writeText(cmd)
		markCopied(true)
	}

	const roundedPercent = progress && progress.percent > 0 ? Math.min(100, Math.round(progress.percent)) : null
	const downloadLabel = roundedPercent !== null && roundedPercent < 100 ? t('update.downloadingPercent', {percent: roundedPercent}) : t('update.downloading')

	// Next to a download the Run button is secondary: Download stays the primary action.
	function renderCommand(cmd: string, runnable: boolean, runVariant: 'default' | 'outline'): ReactNode {
		return (
			<>
				<code className="hidden md:inline font-mono text-xs px-1.5 py-0.5 rounded bg-muted text-foreground" data-testid="update-command">
					{cmd}
				</code>
				<Button type="button" variant="ghost" size="icon-xs" onClick={() => void handleCopy(cmd)} aria-label={copied ? t('update.copied') : t('update.copy')}>
					{copied ? <CopyCheck aria-hidden /> : <Copy aria-hidden />}
				</Button>
				{runnable && (
					<Button type="button" variant={runVariant} onClick={onInstall} disabled={installing} size="sm">
						{installing ? <Spinner data-icon="inline-start" /> : null}
						{installing ? t('update.upgrading') : installError ? t('update.retry') : t('update.runAndRestart')}
					</Button>
				)}
			</>
		)
	}

	return (
		<div
			className={installError ? 'banner-slide-in relative flex min-h-9 shrink-0 items-center justify-between gap-3 border-b border-border bg-primary/12 px-4 py-1.5' : 'banner-slide-in relative flex h-9 shrink-0 items-center justify-between gap-3 border-b border-border bg-primary/12 px-4'}
			data-testid="update-banner"
		>
			<span role={installError ? 'alert' : undefined} className={installError ? 'min-w-0 flex-1 break-words text-sm text-foreground/80' : 'min-w-0 flex-1 truncate text-sm text-foreground/80'} data-testid="update-banner-message">
				{installError ? (
					<span className="text-destructive font-medium">
						{t('update.installFailed')}: {installError}
					</span>
				) : (
					t(copy.messageKey, {version: info.version, currentVersion: info.currentVersion})
				)}
			</span>

			<ButtonGroup className="shrink-0">
				{action.kind === 'install' && (
					<Button type="button" onClick={onInstall} disabled={installing} size="sm">
						{installing ? <Spinner data-icon="inline-start" /> : null}
						{installing ? downloadLabel : installError ? t('update.retry') : t('update.install')}
					</Button>
				)}

				{action.kind === 'download' && (
					<>
						{action.homebrewCommand && renderCommand(action.homebrewCommand, true, 'outline')}
						<Button type="button" onClick={onDownload} size="sm">
							{t(copy.buttonKey ?? 'update.download')}
						</Button>
					</>
				)}

				{action.kind === 'command' && renderCommand(action.cmd, action.runnable, 'default')}

				<Button type="button" variant="ghost" size="icon-xs" onClick={onDismiss} aria-label={t('update.dismiss')}>
					<X aria-hidden />
				</Button>
			</ButtonGroup>

			{installing && roundedPercent !== null ? (
				<div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-primary/20" data-testid="update-banner-progress">
					<div className="h-full bg-primary transition-[width] duration-150" style={{width: `${roundedPercent}%`}} />
				</div>
			) : null}
		</div>
	)
}
