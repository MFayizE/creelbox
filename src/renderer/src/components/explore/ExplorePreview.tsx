import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {ArrowLeft, ArrowRight, ChevronDown, Compass, House, Lock, Plus, RotateCw, Search, ShieldCheck, WandSparkles, type LucideIcon} from 'lucide-react'
import {cn} from '@renderer/lib/utils.js'
import {buttonVariants} from '../ui/button.variants.js'
import {Skeleton} from '../ui/skeleton.js'

type PreviewScene = 'fjord' | 'aurora' | 'ridge' | 'studio'

interface SceneCardSpec {
	scene: PreviewScene
	titleW: string
	metaW: string
}

// Abstract Creelbox-themed compositions in the active token palette: zero
// external imagery or unrelated palette washes, adapting cleanly to light & dark modes.
const SCENE_CARDS: readonly SceneCardSpec[] = [
	{scene: 'fjord', titleW: 'w-4/5', metaW: 'w-1/2'},
	{scene: 'aurora', titleW: 'w-11/12', metaW: 'w-3/5'},
	{scene: 'ridge', titleW: 'w-3/4', metaW: 'w-2/5'},
	{scene: 'studio', titleW: 'w-5/6', metaW: 'w-1/2'}
]

const CHIP_WIDTHS = ['w-10', 'w-14', 'w-12', 'w-16', 'w-11', 'w-9'] as const
const SIDEBAR_WIDTHS = ['w-3/4', 'w-1/2', 'w-2/3', 'w-3/5'] as const

function Block({className}: {className: string}): ReactNode {
	return <Skeleton className={cn('animate-none rounded-full', className)} />
}

function MiniIcon({icon: Icon, flip, lit = false}: {icon: LucideIcon; flip?: boolean; lit?: boolean}): ReactNode {
	return (
		<span className={cn(buttonVariants({variant: 'outline', size: 'icon-xs'}), 'shrink-0', lit && 'border-primary/35 bg-primary/12 text-selected-foreground')}>
			<Icon className={flip ? 'rtl:rotate-180' : undefined} />
		</span>
	)
}

function SceneArtwork({scene}: {scene: PreviewScene}): ReactNode {
	return (
		<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" className="size-full">
			<defs>
				<linearGradient id={`creel-bg-${scene}`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0%" stopColor="var(--background)" stopOpacity="0.96" />
					<stop offset="100%" stopColor="var(--secondary)" stopOpacity="0.92" />
				</linearGradient>
				<radialGradient id={`creel-glow-${scene}`} cx={scene === 'aurora' ? '26%' : '76%'} cy="24%" r="65%">
					<stop offset="0%" stopColor="var(--primary)" stopOpacity="0.34" />
					<stop offset="55%" stopColor="var(--primary)" stopOpacity="0.1" />
					<stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
				</radialGradient>
			</defs>
			<rect width="320" height="180" fill={`url(#creel-bg-${scene})`} />
			<rect width="320" height="180" fill={`url(#creel-glow-${scene})`} />
			{scene === 'fjord' ? (
				<>
					<path d="M0 124 Q88 76 168 108 T320 92 L320 180 L0 180 Z" fill="var(--primary)" fillOpacity="0.12" />
					<path d="M0 140 Q105 110 202 132 T320 120 L320 180 L0 180 Z" fill="var(--primary)" fillOpacity="0.18" />
					<line x1="28" y1="150" x2="156" y2="150" stroke="var(--primary)" strokeOpacity="0.32" strokeWidth="2" strokeLinecap="round" />
					<circle cx="242" cy="48" r="14" fill="var(--primary)" fillOpacity="0.16" />
					<circle cx="242" cy="48" r="4" fill="var(--primary)" fillOpacity="0.72" />
				</>
			) : null}
			{scene === 'aurora' ? (
				<>
					<path d="M-12 108 C56 38 148 134 232 58 C272 24 304 42 332 30" fill="none" stroke="var(--primary)" strokeOpacity="0.45" strokeWidth="14" strokeLinecap="round" />
					<path d="M-12 126 C64 62 156 144 244 74 C282 46 308 58 332 48" fill="none" stroke="var(--primary)" strokeOpacity="0.2" strokeWidth="22" strokeLinecap="round" />
					<path d="M0 148 Q128 118 228 138 T320 130 L320 180 L0 180 Z" fill="var(--background)" fillOpacity="0.75" />
				</>
			) : null}
			{scene === 'ridge' ? (
				<>
					<polygon points="160,18 52,180 268,180" fill="var(--primary)" fillOpacity="0.1" />
					<path d="M0 136 L76 82 L134 120 L214 68 L320 132 L320 180 L0 180 Z" fill="var(--primary)" fillOpacity="0.16" />
					<circle cx="160" cy="76" r="22" fill="none" stroke="var(--primary)" strokeOpacity="0.32" strokeWidth="1.5" />
				</>
			) : null}
			{scene === 'studio' ? (
				<>
					<circle cx="160" cy="90" r="52" fill="none" stroke="var(--primary)" strokeOpacity="0.18" strokeWidth="1.5" />
					<circle cx="160" cy="90" r="32" fill="none" stroke="var(--primary)" strokeOpacity="0.28" strokeWidth="1.5" />
					<circle cx="160" cy="90" r="10" fill="var(--primary)" fillOpacity="0.38" />
					<rect x="64" y="138" width="16" height="10" rx="2" fill="var(--primary)" fillOpacity="0.35" />
					<rect x="86" y="130" width="16" height="18" rx="2" fill="var(--primary)" fillOpacity="0.52" />
					<rect x="108" y="136" width="16" height="12" rx="2" fill="var(--primary)" fillOpacity="0.28" />
					<rect x="196" y="134" width="16" height="14" rx="2" fill="var(--primary)" fillOpacity="0.35" />
					<rect x="218" y="128" width="16" height="20" rx="2" fill="var(--primary)" fillOpacity="0.52" />
					<rect x="240" y="138" width="16" height="10" rx="2" fill="var(--primary)" fillOpacity="0.28" />
				</>
			) : null}
		</svg>
	)
}

// A video card: scenic vector composition, round channel avatar, title and meta lines.
function VideoCard({card}: {card: SceneCardSpec}): ReactNode {
	return (
		<div className="flex min-w-0 flex-col gap-2">
			<div className="relative aspect-video overflow-hidden rounded-lg border border-primary/20 bg-secondary">
				<SceneArtwork scene={card.scene} />
				<span className="absolute end-1.5 bottom-1.5 h-2.5 w-6 rounded-sm border border-border/60 bg-background/80" />
			</div>
			<div className="flex min-w-0 items-start gap-2">
				<Block className="mt-0.5 size-5 shrink-0 bg-primary/18" />
				<div className="flex min-w-0 flex-1 flex-col gap-1.5 pt-0.5">
					<Block className={cn('h-2', card.titleW)} />
					<Skeleton className={cn('h-1.5 animate-none rounded-full bg-foreground/8', card.metaW)} />
				</div>
			</div>
		</div>
	)
}

// The first-run notice's picture of Explore (decorative, so hidden from
// assistive technology and out of the tab order): tab strip + toolbar in
// miniature, with the real look of the Download split, over abstract theme scenes.
export function ExplorePreview({ProfileIcon}: {ProfileIcon: LucideIcon}): ReactNode {
	const {t} = useTranslation()
	return (
		<div aria-hidden inert className="pointer-events-none relative h-44 overflow-hidden rounded-xl border border-primary/20 bg-background/65 select-none mask-b-from-80% sm:h-48 @xl:h-56" data-testid="explore-preview">
			<div className="flex items-center gap-1.5 border-b border-border/70 bg-secondary/75 px-2.5 pt-1.5">
				<Compass className="mb-1.5 size-3.5 shrink-0 text-selected-foreground" />
				<div className="flex min-w-0 items-center gap-1.5 rounded-t-md border border-b-0 border-primary/30 bg-background/85 px-2.5 py-1">
					<span className="size-1.5 shrink-0 rounded-full bg-primary" />
					<Block className="h-1.5 w-12 bg-foreground/30" />
				</div>
				<div className="mb-1 flex items-center gap-1 px-2">
					<Block className="h-1.5 w-10 bg-foreground/12" />
				</div>
				<Plus className="mb-1 size-3 shrink-0 text-subtle-foreground" />
			</div>
			<div className="flex min-w-0 items-center gap-1.5 border-b border-border/70 bg-background/40 px-2 py-1.5" data-testid="explore-preview-toolbar">
				<div className="flex shrink-0 gap-0.5">
					<MiniIcon icon={ArrowLeft} flip />
					<MiniIcon icon={ArrowRight} flip />
					<MiniIcon icon={RotateCw} />
					<MiniIcon icon={House} />
				</div>
				<div className="flex h-6 min-w-10 flex-1 items-center gap-1.5 rounded-full border border-border-strong/60 bg-secondary/75 px-2.5">
					<Lock className="size-2.5 shrink-0 text-selected-foreground" />
					<Block className="h-1.5 w-20 bg-foreground/25" />
				</div>
				<MiniIcon icon={ShieldCheck} lit />
				<span className="flex min-w-0 shrink">
					<span className={cn(buttonVariants({size: 'xs'}), 'min-w-0 shrink rounded-e-none')}>
						<ProfileIcon data-icon="inline-start" />
						<span className="min-w-0 truncate">{t('explore.toolbar.download')}</span>
					</span>
					<span className={cn(buttonVariants({size: 'icon-xs'}), 'shrink-0 rounded-s-none border-s border-s-primary-foreground/25')}>
						<ChevronDown />
					</span>
				</span>
				<MiniIcon icon={WandSparkles} />
			</div>
			<div className="flex flex-col gap-2.5 p-3">
				<div className="flex items-center gap-3">
					<div className="flex shrink-0 items-center gap-1.5">
						<span className="size-2.5 rounded-sm bg-primary/70" />
						<Block className="h-2 w-10 bg-foreground/25" />
					</div>
					<div className="mx-auto flex h-6 w-full max-w-60 min-w-0 items-center justify-between rounded-full border border-border/80 bg-secondary/50 px-2.5">
						<Block className="h-1.5 w-20 bg-foreground/12" />
						<Search className="size-2.5 shrink-0 text-subtle-foreground" />
					</div>
					<Block className="size-5 shrink-0 bg-primary/15" />
				</div>
				<div className="flex gap-3">
					<div className="flex w-1/5 shrink-0 flex-col gap-2 pt-0.5">
						<div className="flex items-center gap-2 rounded-md border border-primary/25 bg-primary/12 px-1.5 py-1">
							<Block className="size-2.5 shrink-0 bg-primary/65" />
							<Block className="h-1.5 w-3/4 bg-primary/45" />
						</div>
						{SIDEBAR_WIDTHS.map(width => (
							<div key={width} className="flex items-center gap-2 px-1.5">
								<Block className="size-2.5 shrink-0" />
								<Block className={cn('h-1.5', width)} />
							</div>
						))}
					</div>
					<div className="flex min-w-0 flex-1 flex-col gap-2.5">
						<div className="flex gap-1.5 overflow-hidden">
							<span className="h-4 w-8 shrink-0 rounded-full border border-primary/35 bg-primary/20" />
							{CHIP_WIDTHS.map(width => (
								<Block key={width} className={cn('h-4 shrink-0 border border-border/50 bg-secondary/70', width)} />
							))}
						</div>
						<div className="grid grid-cols-2 gap-2.5">
							{SCENE_CARDS.map(card => (
								<VideoCard key={card.scene} card={card} />
							))}
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
