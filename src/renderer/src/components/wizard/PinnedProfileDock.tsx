import type {ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {ArrowUpRight, Check, Pin, PinOff} from 'lucide-react'
import {DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent} from '@dnd-kit/core'
import {SortableContext, horizontalListSortingStrategy, sortableKeyboardCoordinates, useSortable} from '@dnd-kit/sortable'
import {CSS} from '@dnd-kit/utilities'
import {KeyboardSortSensor} from '@renderer/lib/keyboardSortSensor.js'
import {cn} from '@renderer/lib/utils.js'
import {useProfileDisplayName} from '@renderer/lib/profileName.js'
import {Badge} from '../ui/badge.js'
import {Button} from '../ui/button.js'
import {PROFILE_ICONS} from './downloadProfileVisuals.js'
import type {ProfilePickerOption} from './profilePickerOptions.js'
import {PINNED_PROFILE_SLOTS} from './pinnedProfiles.js'

// The URL screen's own strip, shown here as it will appear there: cards drag
// to reorder, clicking a card switches the active profile in one click, and
// unfilled slots wait for pins from the library below.
export function PinnedProfileDock({
	pinned,
	waiting,
	unpinnedActiveName,
	spec,
	onPick,
	onUnpin,
	onReorder,
	onPreview
}: {
	pinned: readonly ProfilePickerOption[]
	waiting: number
	unpinnedActiveName?: string | null
	spec: (option: ProfilePickerOption) => string
	onPick?: (option: ProfilePickerOption) => void
	onUnpin: (id: string) => void
	onReorder: (id: string, targetId: string) => void
	onPreview?: () => void
}): ReactNode {
	const {t} = useTranslation()
	const nameOf = useProfileDisplayName()
	const sensors = useSensors(useSensor(PointerSensor, {activationConstraint: {distance: 6}}), useSensor(KeyboardSortSensor, {coordinateGetter: sortableKeyboardCoordinates}))
	const onDragEnd = ({active, over}: DragEndEvent): void => {
		if (over && active.id !== over.id) onReorder(String(active.id), String(over.id))
	}
	const emptySlots = Math.max(0, PINNED_PROFILE_SLOTS - pinned.length)

	return (
		<section className="flex flex-col gap-3 rounded-deck-panel border border-dashed border-border-strong bg-card p-3.5 sm:p-4" data-testid="pinned-profile-dock">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<span className="flex flex-wrap items-center gap-2">
					<span className="size-1.5 rounded-full bg-primary" aria-hidden />
					<span className="text-label uppercase text-subtle-foreground">{t('wizard.url.deck.pinnedDockTitle')}</span>
					<span className="rounded-full border border-border bg-secondary px-2 py-[2px] font-mono text-deck-micro font-semibold text-muted-foreground tabular-nums" data-testid="pinned-profile-dock-count">
						{t('wizard.url.deck.pinnedDockCount', {used: pinned.length, total: PINNED_PROFILE_SLOTS})}
					</span>
					{unpinnedActiveName ? (
						<Badge variant="outline" size="sm" className="border-accent-border bg-accent text-selected-foreground" data-testid="pinned-profile-dock-unpinned-active">
							{t('wizard.url.profile.activeUnpinned', {profileName: unpinnedActiveName})}
						</Badge>
					) : null}
				</span>
				<span className="flex flex-wrap items-center gap-2.5">
					<span className="text-deck-micro text-subtle-foreground" data-testid="pinned-profile-dock-meta">
						{waiting > 0 ? t('wizard.url.profile.pinnedFull', {count: PINNED_PROFILE_SLOTS}) : t('wizard.url.deck.pinnedDockMeta')}
					</span>
					{onPreview ? (
						<Button type="button" variant="outline" size="sm" onClick={onPreview} className="rounded-full" data-testid="pinned-profile-dock-preview">
							{t('wizard.url.profile.previewOnUrl')}
							<ArrowUpRight data-icon="inline-end" />
						</Button>
					) : null}
				</span>
			</div>
			<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
				<SortableContext items={pinned.map(option => option.profile.id)} strategy={horizontalListSortingStrategy}>
					<div className="grid grid-cols-2 gap-2.5 @2xl:grid-cols-3 @4xl:grid-cols-5">
						{pinned.map(option => (
							<PinnedCard key={option.profile.id} option={option} name={nameOf(option.profile)} spec={spec(option)} onPick={onPick ? () => onPick(option) : undefined} onUnpin={onUnpin} />
						))}
						{Array.from({length: emptySlots}, (_, index) => (
							<div key={`empty-slot-${index}`} className="flex min-h-[88px] flex-col items-center justify-center gap-1 rounded-deck-tile border border-dashed border-border-strong p-3 text-center text-deck-micro text-subtle-foreground" data-testid={`pinned-profile-empty-${pinned.length + index + 1}`}>
								<Pin aria-hidden className="size-3.5" />
								<span className="font-semibold">{t('wizard.url.profile.emptySlotTitle', {index: pinned.length + index + 1})}</span>
								<span>{t('wizard.url.profile.emptySlotHint')}</span>
							</div>
						))}
					</div>
				</SortableContext>
			</DndContext>
		</section>
	)
}

function PinnedCard({option, name, spec, onPick, onUnpin}: {option: ProfilePickerOption; name: string; spec: string; onPick?: () => void; onUnpin: (id: string) => void}): ReactNode {
	const {t} = useTranslation()
	const Icon = PROFILE_ICONS[option.profile.icon]
	const {attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging} = useSortable({id: option.profile.id, attributes: {roleDescription: t('wizard.url.profile.movableProfile')}})

	return (
		<div
			ref={setNodeRef}
			style={{transform: CSS.Translate.toString(transform), transition}}
			className={cn(
				'group relative flex touch-none flex-col gap-2 rounded-deck-tile border p-3.5 text-start transition-colors',
				option.current ? 'card-active-fill border-primary shadow-accent-soft' : 'border-border bg-secondary hover:border-border-strong',
				isDragging ? 'z-20 cursor-grabbing outline-2 outline-offset-2 outline-primary/70' : ''
			)}
			data-testid={`pinned-profile-${option.profile.id}`}
		>
			<span className="flex items-center justify-between gap-1">
				<Button
					type="button"
					variant="ghost"
					size="icon-xs"
					ref={setActivatorNodeRef}
					{...attributes}
					{...listeners}
					aria-label={t('wizard.url.profile.movableProfile')}
					data-testid={`pinned-profile-${option.profile.id}-grip`}
					className={cn('size-[30px] cursor-grab rounded-lg [&_svg]:size-4 active:cursor-grabbing', option.current ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground' : 'bg-card text-muted-foreground hover:bg-card hover:text-foreground')}
				>
					<Icon aria-hidden />
				</Button>
				<span className="flex items-center gap-1">
					{option.current ? <Check aria-hidden className="size-3.5 text-selected-foreground" /> : null}
					<Button
						type="button"
						variant="ghost"
						size="icon-xs"
						onClick={event => {
							event.stopPropagation()
							onUnpin(option.profile.id)
						}}
						aria-label={t('wizard.url.profile.unpinAria', {profileName: name})}
						className="opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
						data-testid={`pinned-profile-${option.profile.id}-unpin`}
					>
						<PinOff aria-hidden />
					</Button>
				</span>
			</span>
			{onPick ? (
				<Button type="button" variant="ghost" onClick={onPick} className="flex h-auto min-w-0 flex-col items-stretch gap-0.5 p-0 text-start hover:bg-transparent dark:hover:bg-transparent" data-testid={`pinned-profile-${option.profile.id}-pick`}>
					<span className="truncate text-deck-action font-bold text-foreground">{name}</span>
					<span className="truncate text-deck-micro font-normal text-muted-foreground">{spec}</span>
				</Button>
			) : (
				<span className="flex flex-col gap-0.5">
					<span className="truncate text-deck-action font-bold">{name}</span>
					<span className="truncate text-deck-micro text-muted-foreground">{spec}</span>
				</span>
			)}
		</div>
	)
}
