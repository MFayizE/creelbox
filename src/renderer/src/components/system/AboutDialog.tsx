import {type ReactNode} from 'react'
import {useShallow} from 'zustand/react/shallow'
import {useTranslation} from 'react-i18next'
import {ExternalLink, Share2} from 'lucide-react'
import {WEBSITE_URL} from '@shared/constants.js'
import {SourceCapabilityStrip} from '../shared/SourceCapabilityStrip.js'
import {Button} from '../ui/button.js'
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle} from '../ui/dialog.js'
import {useAppStore} from '../../store/useAppStore.js'
import {UpdateCheckControl} from './UpdateCheckControl.js'
import appIcon from '../../assets/App-icon-HQ.png'
import {openLink} from '@renderer/lib/hostActions.js'

const GITHUB_URL = 'https://github.com/MFayizE/creelbox'
const NOTICES_URL = 'https://github.com/MFayizE/creelbox/blob/main/THIRD_PARTY_NOTICES.txt'
const LICENSE_URL = 'https://github.com/MFayizE/creelbox/blob/main/LICENSE'

function sourceTagUrl(): string {
	return `${GITHUB_URL}/tree/v${window.appVersion}`
}

function openExternalUrl(url: string): void {
	void openLink(url)
}

export function AboutDialog(): ReactNode {
	const {t} = useTranslation()
	const {aboutDialogOpen, setAboutDialogOpen, openShareDialog} = useAppStore(useShallow(state => ({aboutDialogOpen: state.aboutDialogOpen, setAboutDialogOpen: state.setAboutDialogOpen, openShareDialog: state.openShareDialog})))

	function handleShare(): void {
		setAboutDialogOpen(false)
		openShareDialog()
	}

	return (
		<Dialog open={aboutDialogOpen} onOpenChange={setAboutDialogOpen}>
			<DialogContent data-testid="about-dialog">
				<DialogHeader className="items-center text-center">
					<img src={appIcon} alt="" width={72} height={72} className="rounded-xl shadow-sm" draggable={false} />
					<DialogTitle className="text-lg">Creelbox</DialogTitle>
					<span className="text-xs text-muted-foreground tabular-nums">v{window.appVersion}</span>
					<DialogDescription className="text-center">{t('about.tagline')}</DialogDescription>
					<span className="text-xs text-muted-foreground text-center">{t('about.forkNotice')}</span>
				</DialogHeader>

				<div className="flex flex-wrap gap-2 justify-center">
					<Button type="button" variant="outline" size="sm" onClick={() => openExternalUrl(WEBSITE_URL)} data-testid="about-link-website">
						{t('about.websiteLink')}
						<ExternalLink size={12} aria-hidden />
					</Button>
					<Button type="button" variant="outline" size="sm" onClick={() => openExternalUrl(GITHUB_URL)} data-testid="about-link-github">
						{t('about.githubLink')}
						<ExternalLink size={12} aria-hidden />
					</Button>
					<Button type="button" variant="outline" size="sm" onClick={handleShare} data-testid="about-link-share">
						{t('share.shareAction')}
						<Share2 size={12} aria-hidden />
					</Button>
				</div>

				<SourceCapabilityStrip testId="about-capabilities" className="mx-auto w-full" />

				<div className="flex justify-center">
					<UpdateCheckControl className="justify-center" />
				</div>

				<div className="flex flex-col items-center gap-2 text-xs text-muted-foreground">
					<span>{t('about.licenseLine')}</span>
					<div className="flex flex-wrap items-center justify-center gap-3">
						<Button type="button" variant="link" size="inline" onClick={() => openExternalUrl(LICENSE_URL)} className="text-muted-foreground underline hover:text-foreground" data-testid="about-link-license">
							{t('about.licenseLink')}
							<ExternalLink className="size-3" aria-hidden />
						</Button>
						<Button type="button" variant="link" size="inline" onClick={() => openExternalUrl(NOTICES_URL)} className="text-muted-foreground underline hover:text-foreground" data-testid="about-link-notices">
							{t('about.thirdPartyNotices')}
							<ExternalLink className="size-3" aria-hidden />
						</Button>
						<Button type="button" variant="link" size="inline" onClick={() => openExternalUrl(sourceTagUrl())} className="text-muted-foreground underline hover:text-foreground" data-testid="about-link-source">
							{t('about.sourceCodeLink', {version: window.appVersion})}
							<ExternalLink className="size-3" aria-hidden />
						</Button>
					</div>
				</div>
			</DialogContent>
		</Dialog>
	)
}
