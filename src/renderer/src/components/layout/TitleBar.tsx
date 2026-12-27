import {useEffect, useState, type ReactNode} from 'react'
import {Minus, Square, Minimize2, X} from 'lucide-react'
import {useTranslation} from 'react-i18next'
import {cn} from '@renderer/lib/utils.js'
import {isAndroidHost} from '@renderer/lib/platform.js'
import appIcon from '@renderer/assets/App-icon-HQ.png'

const drag: React.CSSProperties = {WebkitAppRegion: 'drag'} as React.CSSProperties
const noDrag: React.CSSProperties = {WebkitAppRegion: 'no-drag'} as React.CSSProperties

function WinLinuxControls({isMaximized}: {isMaximized: boolean}): ReactNode {
	const {t} = useTranslation()
	return (
		<div className="flex items-center" style={noDrag} data-testid="window-controls-win">
			<button type="button" aria-label={t('titleBar.minimize')} data-testid="wc-minimize" onClick={() => void window.appApi.window.minimize()} className="h-8 w-10 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
				<Minus size={10} strokeWidth={2.5} />
			</button>
			<button type="button" aria-label={isMaximized ? t('titleBar.restore') : t('titleBar.maximize')} data-testid="wc-maximize" onClick={() => void window.appApi.window.maximize()} className="h-8 w-10 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
				{isMaximized ? <Minimize2 size={11} strokeWidth={2.5} /> : <Square size={10} strokeWidth={2.5} />}
			</button>
			<button type="button" aria-label={t('titleBar.close')} data-testid="wc-close" onClick={() => void window.appApi.window.close()} className="h-8 w-10 flex items-center justify-center text-muted-foreground hover:text-window-close-foreground hover:bg-window-close transition-colors">
				<X size={11} strokeWidth={2.5} />
			</button>
		</div>
	)
}

// `aboveSplash`: the start screen covers the whole window, and a setup that
// takes minutes or fails must still leave the window's own buttons in reach.
export function TitleBar({aboveSplash = false}: {aboveSplash?: boolean}): ReactNode {
	const android = isAndroidHost()
	const isMac = window.platform === 'darwin'
	const [isMaximized, setIsMaximized] = useState(false)

	useEffect(() => {
		if (android) return undefined
		void window.appApi.window.isMaximized().then(setIsMaximized)
		return window.appApi.window.onMaximizedChange(setIsMaximized)
	}, [android])

	if (android) return null

	return (
		<header className={cn('chrome-glass flex h-9 shrink-0 select-none items-center border-b border-border', aboveSplash && 'relative z-90', isMac ? 'ps-0 pe-2' : 'ps-4 pe-0')} style={drag} data-testid="title-bar">
			{isMac && <div aria-hidden="true" className="w-20 shrink-0" data-testid="native-window-controls-spacer" />}

			<span className={cn('flex-1 flex items-center gap-1.5 text-xs font-medium text-muted-foreground tracking-wide', isMac ? 'justify-center' : 'ps-1 text-start')}>
				<img src={appIcon} alt="" width={14} height={14} className="opacity-70" draggable={false} />
				Creelbox
			</span>

			{!isMac && <WinLinuxControls isMaximized={isMaximized} />}
		</header>
	)
}
