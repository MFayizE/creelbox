import type {ReactNode} from 'react'
import {Copy, CopyCheck} from 'lucide-react'
import {useTranslation} from 'react-i18next'
import type {UpdateAvailablePayload} from '@shared/types.js'
import type {UpdateProgressPayload} from '@shared/updaterTypes.js'
import {Button} from '../ui/button.js'
import {Spinner} from '../ui/spinner.js'
import {useCopyFeedback} from '../shared/useCopyFeedback.js'
import {resolveAction, resolveBannerCopy, updatePercent} from './updateBannerAction.js'

interface UpdateActionsProps {
	info: UpdateAvailablePayload
	installing: boolean
	installError: string | null
	progress: UpdateProgressPayload | null
	primary?: 'default' | 'glow'
	onInstall: () => void
	onDownload: () => void
}

function CommandActions({cmd, run}: {cmd: string; run?: ReactNode}): ReactNode {
	const {t} = useTranslation()
	const {copied, copy} = useCopyFeedback()
	return (
		<>
			<code dir="ltr" className="min-w-0 rounded bg-muted px-1.5 py-0.5 font-mono text-xs wrap-anywhere text-foreground select-text" data-testid="update-command">
				{cmd}
			</code>
			<Button type="button" variant="ghost" size="icon-xs" onClick={() => void copy(cmd)} aria-label={copied ? t('update.copied') : t('update.copy')}>
				{copied ? <CopyCheck aria-hidden /> : <Copy aria-hidden />}
			</Button>
			{run}
		</>
	)
}

/**
 * What the user can do about an announced version, for the banner and for the
 * update check in Settings and About. Each install channel has its own answer,
 * so both places must show the same one.
 */
export function UpdateActions({info, installing, installError, progress, primary = 'default', onInstall, onDownload}: UpdateActionsProps): ReactNode {
	const {t} = useTranslation()
	const action = resolveAction(info, window.platform)
	const percent = updatePercent(progress)
	const downloading = percent !== null && percent < 100 ? t('update.downloadingPercent', {percent}) : t('update.downloading')

	function runButton(variant: 'default' | 'glow' | 'outline', labels: {idle: string; busy: string}): ReactNode {
		return (
			<Button type="button" variant={variant} size="sm" onClick={onInstall} disabled={installing} data-testid="update-install">
				{installing ? <Spinner data-icon="inline-start" /> : null}
				{installing ? labels.busy : installError ? t('update.retry') : labels.idle}
			</Button>
		)
	}

	const commandLabels = {idle: t('update.runAndRestart'), busy: t('update.upgrading')}

	switch (action.kind) {
		case 'install':
			return runButton(primary, {idle: t('update.install'), busy: downloading})
		case 'command':
			return <CommandActions cmd={action.cmd} run={action.runnable ? runButton(primary, commandLabels) : null} />
		case 'download':
			return (
				<>
					{/* Next to a download the Run button is secondary: Download stays the primary action. */}
					{action.homebrewCommand ? <CommandActions cmd={action.homebrewCommand} run={runButton('outline', commandLabels)} /> : null}
					<Button type="button" variant={primary} size="sm" onClick={onDownload} data-testid="update-download">
						{t(resolveBannerCopy(info, window.platform).buttonKey ?? 'update.download')}
					</Button>
				</>
			)
	}
}
