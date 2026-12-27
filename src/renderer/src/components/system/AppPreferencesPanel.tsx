import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {useShallow} from 'zustand/react/shallow'
import {ArrowUpRight, Info, MessageCircle, Share2} from 'lucide-react'
import {ZOOM_MAX, ZOOM_MIN, ZOOM_STEP} from '@shared/schemas.js'
import {cn} from '@renderer/lib/utils.js'
import {Button} from '../ui/button.js'
import {Field, FieldContent, FieldDescription, FieldTitle} from '../ui/field.js'
import {useAppStore} from '../../store/useAppStore.js'
import {BrandMark} from '../shared/BrandMark.js'
import {SettingsGroup} from '../settings/SettingsGroup.js'
import {isFeedbackConfigured} from './feedbackForms.js'
import {LanguagePicker} from './LanguagePicker.js'
import {ThemeToggle} from './ThemeToggle.js'
import {ToolsSettingsFields} from './ToolsSettingsFields.js'
import {UpdateCheckControl} from './UpdateCheckControl.js'
import {openLink} from '@renderer/lib/hostActions.js'

const GITHUB_ISSUES_URL = 'https://github.com/MFayizE/creelbox/issues'

export function AppearanceFields(): ReactNode {
	const {t} = useTranslation()
	const {uiZoom, setUiZoom} = useAppStore(useShallow(state => ({uiZoom: state.uiZoom, setUiZoom: state.setUiZoom})))

	return (
		<>
			<Field className="gap-2.5" data-testid="setting-theme">
				<FieldContent className="sr-only">
					<FieldTitle>{t('settings.appearance.theme')}</FieldTitle>
					<FieldDescription>{t('settings.appearance.themeDesc')}</FieldDescription>
				</FieldContent>
				<ThemeToggle variant="cards" />
			</Field>

			<Field orientation="horizontal" className="items-center justify-between gap-3" data-testid="setting-zoom">
				<FieldContent>
					<FieldTitle>{t('settings.appearance.zoom')}</FieldTitle>
					<FieldDescription>{t('settings.appearance.zoomDesc')}</FieldDescription>
				</FieldContent>
				<div className="inline-flex shrink-0 items-center overflow-hidden rounded-deck-chip border border-border-strong bg-background tabular-nums">
					<Button type="button" variant="ghost" size="icon-sm" className="rounded-none border-e border-border bg-secondary" aria-label={t('app.zoomOut')} onClick={() => setUiZoom(uiZoom - ZOOM_STEP)} disabled={uiZoom <= ZOOM_MIN}>
						−
					</Button>
					<span className="min-w-16 px-2.5 text-center text-deck-meta font-bold text-foreground">{Math.round(uiZoom * 100)}%</span>
					<Button type="button" variant="ghost" size="icon-sm" className="rounded-none border-s border-border bg-secondary" aria-label={t('app.zoomIn')} onClick={() => setUiZoom(uiZoom + ZOOM_STEP)} disabled={uiZoom >= ZOOM_MAX}>
						+
					</Button>
				</div>
			</Field>

			<Field orientation="horizontal" className="items-center justify-between gap-3" data-testid="setting-language">
				<FieldContent>
					<FieldTitle>{t('settings.appearance.language')}</FieldTitle>
					<FieldDescription>{t('settings.appearance.languageDesc')}</FieldDescription>
				</FieldContent>
				<LanguagePicker />
			</Field>
		</>
	)
}

export function AboutActionsFields(): ReactNode {
	const {t} = useTranslation()
	const {setAboutDialogOpen, openShareDialog, setFeedbackDialogOpen, language} = useAppStore(useShallow(state => ({setAboutDialogOpen: state.setAboutDialogOpen, openShareDialog: state.openShareDialog, setFeedbackDialogOpen: state.setFeedbackDialogOpen, language: state.language})))
	const version = window.appVersion || '1.0.0'

	return (
		<>
			{/* Always on dark ink, so everything in it takes the dark theme. */}
			<div className="settings-about-hero dark flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6" data-testid="about-hero-card">
				<div className="flex flex-col gap-2">
					<BrandMark kind="wordmark" className="h-8 w-auto self-start" label="Creelbox" />
					<p className="text-label text-muted-foreground font-semibold tracking-widest uppercase">{t('about.headlineSubtitle')}</p>
					<p className="text-deck-meta text-subtle-foreground">{t('about.meta', {version})}</p>
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<Button type="button" variant="glow" size="sm" onClick={() => setAboutDialogOpen(true)} data-testid="btn-about">
						<Info data-icon="inline-start" aria-hidden />
						{t('about.button')}
					</Button>
					<UpdateCheckControl />
					<Button type="button" variant="outline" size="sm" onClick={() => openShareDialog()} data-testid="btn-share">
						<Share2 data-icon="inline-start" aria-hidden />
						{t('share.footerLabel')}
					</Button>
					{isFeedbackConfigured(language) ? (
						<Button type="button" variant="outline" size="sm" onClick={() => setFeedbackDialogOpen(true)} data-testid="btn-feedback">
							<MessageCircle data-icon="inline-start" aria-hidden />
							{t('app.feedback')}
						</Button>
					) : null}
				</div>
			</div>

			<ToolsSettingsFields />

			<SettingsGroup heading={t('settings.groups.about')} testId="about-group">
				<Field orientation="horizontal" className="items-center justify-between gap-3" data-testid="setting-app-actions">
					<FieldContent>
						<FieldTitle>{t('settings.appearance.aboutDesc')}</FieldTitle>
						<FieldDescription>{t('about.licenseLine')}</FieldDescription>
					</FieldContent>
					<Button type="button" variant="outline" size="sm" onClick={() => void openLink(GITHUB_ISSUES_URL)} className={cn('shrink-0')} data-testid="btn-report-issue">
						{t('about.reportIssue')}
						<ArrowUpRight data-icon="inline-end" aria-hidden />
					</Button>
				</Field>
			</SettingsGroup>
		</>
	)
}
