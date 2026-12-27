import {useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {FolderOpen, FolderSearch, RotateCcw} from 'lucide-react'
import type {DownloadProfile} from '@shared/types.js'
import {cn} from '@renderer/lib/utils.js'
import {Hint} from '../shared/Hint.js'
import {Button} from '../ui/button.js'
import {Popover, PopoverContent, PopoverTrigger} from '../ui/popover.js'
import {PathText} from '../shared/PathText.js'

// Where the next pull lands, changed from the screen that starts it. The
// profile still owns the folder — this writes to the same override the editor
// writes to — but reaching it no longer means opening the editor.
export function DeckDestinationMenu({profile, destination, detail, onPick, onReset}: {profile: DownloadProfile; destination: string; detail: string; onPick: () => Promise<void>; onReset: () => Promise<void>}): ReactNode {
	const {t} = useTranslation()
	const [open, setOpen] = useState(false)
	const overridden = profile.output.kind === 'fixed'

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<Hint label={destination}>
				<PopoverTrigger
					render={
						<Button type="button" variant="ghost" className={cn('h-8 max-w-56 min-w-0 shrink gap-1.5 rounded-deck-control border bg-card px-2.5 text-muted-foreground sm:max-w-64', overridden ? 'border-primary/45 text-foreground' : 'border-border')} data-testid="profiles-profile-destination">
							<FolderOpen aria-hidden className={cn('size-4 shrink-0', overridden && 'text-selected')} />
							<span className="sr-only">{t('wizard.url.profile.savesTo')}</span>
							<span className="truncate font-mono text-deck-micro">
								<PathText>{destination}</PathText>
							</span>
						</Button>
					}
				/>
			</Hint>
			<PopoverContent align="start" className="flex w-72 flex-col gap-2 p-3" data-testid="deck-destination-menu">
				<span className="flex flex-col gap-1">
					<span className="text-label uppercase text-muted-foreground">{t('wizard.url.profile.savesTo')}</span>
					<span className="wrap-anywhere font-mono text-deck-micro">
						<PathText>{destination}</PathText>
					</span>
					<span className="text-deck-micro text-subtle-foreground">{detail}</span>
				</span>
				<span className="flex flex-col gap-1.5">
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={() => {
							setOpen(false)
							void onPick()
						}}
						data-testid="deck-destination-choose"
					>
						<FolderSearch aria-hidden />
						{t('wizard.url.profile.chooseFolder')}
					</Button>
					{overridden ? (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => {
								setOpen(false)
								void onReset()
							}}
							data-testid="deck-destination-reset"
						>
							<RotateCcw aria-hidden />
							{t('wizard.url.profile.useGlobalFolder')}
						</Button>
					) : null}
				</span>
			</PopoverContent>
		</Popover>
	)
}
