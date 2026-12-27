import type React from 'react'
import {useShallow} from 'zustand/react/shallow'
import {Sun, Moon, Monitor} from 'lucide-react'
import {useTranslation} from 'react-i18next'
import {type UiTheme, uiThemeSchema} from '@shared/schemas.js'
import {cn} from '@renderer/lib/utils.js'
import {ToggleGroup, ToggleGroupItem} from '../ui/toggle-group.js'
import {useAppStore} from '../../store/useAppStore.js'
import {Hint} from '../shared/Hint.js'
import {Button} from '../ui/button.js'

const UI_THEMES = new Set<string>(uiThemeSchema.options)

function isUiTheme(value: string | undefined): value is UiTheme {
	return value !== undefined && UI_THEMES.has(value)
}

function shouldSyncThemeToUrl(): boolean {
	if (import.meta.env.MODE === 'browser-mock') return true
	if (import.meta.env.MODE !== 'test') return false
	const params = new URLSearchParams(window.location.search)
	return params.has('theme')
}

function syncThemeToUrl(theme: UiTheme): void {
	if (!shouldSyncThemeToUrl()) return
	const url = new URL(window.location.href)
	url.searchParams.set('theme', theme)
	window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`)
}

// The rail has room for one square, not a three-way group, and the prototype
// draws a single button there. Cycling rather than flipping is what keeps the
// system option: a flip would have to drop it, and "follow the OS" is the
// default, so dropping it would strand anyone who never changed the setting.
// The three-way control still exists in full, in Settings.
export function ThemeCycleButton({className}: {className?: string}): React.JSX.Element {
	const {t} = useTranslation()
	const {uiTheme, setUiTheme} = useAppStore(useShallow(state => ({uiTheme: state.uiTheme, setUiTheme: state.setUiTheme})))
	const order: readonly UiTheme[] = ['light', 'dark', 'system']
	const next = order[(order.indexOf(uiTheme) + 1) % order.length] ?? 'system'
	const Icon = uiTheme === 'light' ? Sun : uiTheme === 'dark' ? Moon : Monitor
	const label = t(uiTheme === 'light' ? 'theme.light' : uiTheme === 'dark' ? 'theme.dark' : 'theme.system')
	return (
		<Hint label={label}>
			<Button
				type="button"
				variant="ghost"
				size="icon"
				className={className}
				data-testid="rail-theme-toggle"
				aria-label={label}
				onClick={() => {
					setUiTheme(next)
					syncThemeToUrl(next)
				}}
			>
				<Icon aria-hidden />
			</Button>
		</Hint>
	)
}

export function ThemeToggle({variant = 'compact'}: {variant?: 'compact' | 'cards'} = {}): React.JSX.Element {
	const {t} = useTranslation()
	const {uiTheme, setUiTheme} = useAppStore(useShallow(state => ({uiTheme: state.uiTheme, setUiTheme: state.setUiTheme})))

	if (variant === 'cards') {
		const cards: readonly {value: UiTheme; labelKey: 'theme.light' | 'theme.system' | 'theme.dark'; subKey: 'settings.appearance.themeLightSub' | 'settings.appearance.themeSystemSub' | 'settings.appearance.themeDarkSubBlack'; mockClass: string}[] = [
			{value: 'light', labelKey: 'theme.light', subKey: 'settings.appearance.themeLightSub', mockClass: 'settings-theme-mock-light'},
			{value: 'system', labelKey: 'theme.system', subKey: 'settings.appearance.themeSystemSub', mockClass: 'settings-theme-mock-system'},
			{value: 'dark', labelKey: 'theme.dark', subKey: 'settings.appearance.themeDarkSubBlack', mockClass: 'settings-theme-mock-dark'}
		]
		return (
			<ToggleGroup
				value={[uiTheme]}
				onValueChange={arr => {
					const nextTheme = arr[0]
					if (!isUiTheme(nextTheme)) return
					setUiTheme(nextTheme)
					syncThemeToUrl(nextTheme)
				}}
				className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3"
				aria-label={t('settings.appearance.theme')}
			>
				{cards.map(card => {
					const active = uiTheme === card.value
					return (
						<ToggleGroupItem
							key={card.value}
							value={card.value}
							aria-label={t(card.labelKey)}
							className={cn('flex h-auto flex-col items-stretch gap-2 rounded-xl border p-2.5 text-start whitespace-normal transition-colors', active ? 'border-accent-border bg-accent text-foreground' : 'border-border bg-secondary text-foreground hover:border-border-strong')}
							data-testid={`theme-card-${card.value}`}
						>
							<span className={cn('settings-theme-mock', card.mockClass)} aria-hidden>
								<span className="settings-theme-mock-bar" />
								<span className="settings-theme-mock-line" />
								<span className="settings-theme-mock-line settings-theme-mock-line-short" />
							</span>
							<span className="flex flex-col gap-0.5">
								<span className="text-deck-action font-bold">{t(card.labelKey)}</span>
								<span className="text-deck-micro font-normal text-muted-foreground">{t(card.subKey)}</span>
							</span>
						</ToggleGroupItem>
					)
				})}
			</ToggleGroup>
		)
	}

	return (
		<ToggleGroup
			value={[uiTheme]}
			onValueChange={arr => {
				const nextTheme = arr[0]
				if (!isUiTheme(nextTheme)) return
				setUiTheme(nextTheme)
				syncThemeToUrl(nextTheme)
			}}
			size="sm"
		>
			<Hint label={t('theme.light')}>
				<ToggleGroupItem value="light" aria-label={t('theme.light')}>
					<Sun className="size-3" />
				</ToggleGroupItem>
			</Hint>
			<Hint label={t('theme.system')}>
				<ToggleGroupItem value="system" aria-label={t('theme.system')}>
					<Monitor className="size-3" />
				</ToggleGroupItem>
			</Hint>
			<Hint label={t('theme.dark')}>
				<ToggleGroupItem value="dark" aria-label={t('theme.dark')}>
					<Moon className="size-3" />
				</ToggleGroupItem>
			</Hint>
		</ToggleGroup>
	)
}
