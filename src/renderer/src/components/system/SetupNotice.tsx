import type {ReactNode} from 'react'
import {AlertTriangle, RefreshCw} from 'lucide-react'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {useAppStore} from '../../store/useAppStore.js'
import {Button} from '../ui/button.js'

/**
 * Stays over the app while someone who left the failed setup for Settings still
 * has no working tools: it says why nothing downloads, and leads back.
 */
export function SetupNotice(): ReactNode {
	const {t} = useTranslation()
	const {unfinished, repairWarmup, setSplashDismissed} = useAppStore(useShallow(state => ({unfinished: state.splashDismissed && state.warmupBlocking.length > 0, repairWarmup: state.repairWarmup, setSplashDismissed: state.setSplashDismissed})))
	if (!unfinished) return null

	return (
		<div className="flex min-h-9 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-warning/30 bg-warning/10 px-4 py-1 text-sm" data-testid="setup-notice">
			<span role="status" className="flex min-w-0 grow items-center gap-2 font-medium text-foreground">
				<AlertTriangle className="size-4 shrink-0 text-warning" aria-hidden /> {t('repair.title')}
			</span>
			<Button
				type="button"
				variant="outline"
				size="sm"
				className="ms-auto"
				onClick={() => {
					setSplashDismissed(false)
					void repairWarmup()
				}}
			>
				<RefreshCw data-icon="inline-start" aria-hidden /> {t('repair.actions.retrySetup')}
			</Button>
		</div>
	)
}
