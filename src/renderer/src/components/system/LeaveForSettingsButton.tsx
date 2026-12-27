import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {useAppStore} from '../../store/useAppStore.js'
import {Button} from '../ui/button.js'

// Leaves a failed setup for Settings. SetupNotice leads back.
export function LeaveForSettingsButton({size = 'default'}: {size?: 'default' | 'sm'}): ReactNode {
	const {t} = useTranslation()
	const openSettings = useAppStore(state => state.openSettings)
	const setSplashDismissed = useAppStore(state => state.setSplashDismissed)
	return (
		<Button
			type="button"
			variant="outline"
			size={size}
			onClick={() => {
				openSettings()
				setSplashDismissed(true)
			}}
			data-testid="setup-open-settings"
		>
			{t('splash.warmupOpenSettings')}
		</Button>
	)
}
