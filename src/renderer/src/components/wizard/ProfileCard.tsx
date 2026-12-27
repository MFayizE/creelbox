// One profile's card, wherever a profile is picked: its icon, its name, the
// badges that say where it comes from (Built-in, Custom, Modified) and that it
// is Hidden, the check on the one in use, the summary hint beside it and its
// format for screen readers. The pick is a Button.
//
// Two sizes: a tile in the picker's grid, and a row in the picker's list (and,
// as a label only, in a right-click menu).

import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {Check} from 'lucide-react'
import type {DownloadProfileOrigin} from '@shared/downloadProfiles.js'
import type {DownloadProfile} from '@shared/types.js'
import {profileFormatLabel} from '@shared/profileFormatLabel.js'
import {useProfileDisplayName} from '@renderer/lib/profileName.js'
import {cn} from '@renderer/lib/utils.js'
import {Badge} from '../ui/badge.js'
import {Button} from '../ui/button.js'
import {Hint} from '../shared/Hint.js'
import {PROFILE_ICONS} from './downloadProfileVisuals.js'
import {ProfileSummaryContent} from './ProfileSummaryContent.js'

type ProfileCardSize = 'tile' | 'row'

export interface ProfileIdentity {
	profile: DownloadProfile
	origin: DownloadProfileOrigin
	// Tagged Hidden: turned off in the Profiles tab, or no longer saved.
	hidden: boolean
}

const SIZES = {
	tile: {button: 'outline', pick: 'choice-surface min-h-12 gap-2.5 px-2.5 py-2'},
	// The ghost button's own hover (muted at half strength) is invisible on the
	// dark popover and would replace the selected tint: a row hovers in the
	// selected tint, lighter, and the selected row keeps its tint on hover.
	row: {button: 'ghost', pick: 'min-h-10 gap-2.5 px-2 py-1.5 hover:bg-primary/8 data-selected:bg-primary/12 data-selected:hover:bg-primary/12 dark:hover:bg-primary/8 dark:data-selected:hover:bg-primary/12'}
} as const satisfies Record<ProfileCardSize, {button: 'outline' | 'ghost'; pick: string}>

function ProfileBadges({origin, hidden}: {origin: DownloadProfileOrigin; hidden: boolean}): ReactNode {
	const {t} = useTranslation()
	const changed = origin.kind === 'custom' || origin.overridden
	return (
		<>
			<Badge variant={changed ? 'outline' : 'secondary'} size="sm">
				{origin.kind === 'custom' ? t('wizard.url.profile.badgeCustom') : origin.overridden ? t('wizard.url.profile.badgeModified') : t('wizard.url.profile.badgeBuiltIn')}
			</Badge>
			{hidden ? (
				<Badge variant="outline" size="sm">
					{t('wizard.url.profile.badgeDisabled')}
				</Badge>
			) : null}
		</>
	)
}

// Icon, name and badges: the card's identity without the pick around it, which
// is all a right-click menu's radio item can hold.
export function ProfileCardLabel({profile, origin, hidden}: ProfileIdentity): ReactNode {
	const nameOf = useProfileDisplayName()
	const Icon = PROFILE_ICONS[profile.icon]
	return (
		<>
			<Icon className="shrink-0 text-selected-foreground" aria-hidden />
			<span className="min-w-0 flex-1">
				<span className="flex min-w-0 items-center gap-1.5">
					<span className="truncate text-sm font-semibold text-foreground">{nameOf(profile)}</span>
					<ProfileBadges origin={origin} hidden={hidden} />
				</span>
			</span>
		</>
	)
}

interface ProfileCardPickProps extends ProfileIdentity {
	size: ProfileCardSize
	// The profile in use: checked, on a selected surface.
	current: boolean
	onPick: () => void
	testId: string
}

// A profile as one option of a picker: a tile in the grid, a row in the list.
export function ProfileCardPick({profile, origin, hidden, size, current, onPick, testId}: ProfileCardPickProps): ReactNode {
	const {t, i18n} = useTranslation()
	return (
		<Hint label={<ProfileSummaryContent profile={profile} />} delay={600} side="inline-end">
			<Button
				type="button"
				variant={SIZES[size].button}
				onClick={onPick}
				aria-pressed={current}
				aria-description={profileFormatLabel(profile, t, i18n.language)}
				data-selected={current || undefined}
				className={cn('h-auto w-full justify-start rounded-md text-start whitespace-normal', SIZES[size].pick)}
				data-testid={testId}
			>
				<ProfileCardLabel profile={profile} origin={origin} hidden={hidden} />
				<Check className={cn('shrink-0 text-selected-foreground transition-opacity duration-150', current ? 'opacity-100' : 'opacity-0')} aria-hidden />
			</Button>
		</Hint>
	)
}
