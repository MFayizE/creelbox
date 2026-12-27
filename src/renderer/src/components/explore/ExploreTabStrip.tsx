import {useRef, type KeyboardEvent, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {Plus, X} from 'lucide-react'
import {cn} from '@renderer/lib/utils.js'
import {Button} from '../ui/button.js'
import type {ExplorePageTab} from './exploreTabs.js'

// Browser-style page tabs integrated right into the top bar on Explore.
export function ExploreTabStrip({tabs, activeId, onSelect, onClose, onOpen}: {tabs: readonly ExplorePageTab[]; activeId: string; onSelect: (id: string) => void; onClose: (id: string) => void; onOpen: () => void}): ReactNode {
	const {t} = useTranslation()
	const listRef = useRef<HTMLDivElement>(null)

	function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
		if (tabs.length === 0) return
		let nextIndex: number | null = null
		if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length
		else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length
		else if (event.key === 'Home') nextIndex = 0
		else if (event.key === 'End') nextIndex = tabs.length - 1
		if (nextIndex === null) return
		event.preventDefault()
		const buttons = listRef.current?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
		buttons?.[nextIndex]?.focus()
	}

	return (
		<div className="flex min-w-0 flex-1 items-end gap-1" data-testid="explore-tab-strip">
			<div ref={listRef} role="tablist" aria-label={t('explore.tabs.aria')} className="flex min-w-0 items-end gap-1 overflow-x-auto overflow-y-hidden pt-0.5">
				{tabs.map((tab, index) => {
					const active = tab.id === activeId
					return (
						<span key={tab.id} className={cn('explore-tab-item group/tab flex h-8 max-w-56 min-w-0 shrink-0 items-center gap-1.5 overflow-hidden rounded-t-deck-control border border-b-0 px-3 text-deck-meta font-semibold transition-colors', active ? 'explore-tab-active' : 'text-muted-foreground')}>
							<Button
								type="button"
								variant="ghost"
								size="sm"
								role="tab"
								aria-selected={active}
								tabIndex={active ? 0 : -1}
								onKeyDown={event => handleTabKeyDown(event, index)}
								onClick={() => onSelect(tab.id)}
								className="h-auto min-w-0 shrink gap-1.5 p-0 text-deck-meta font-semibold hover:bg-transparent"
								data-testid={`explore-tab-${tab.id}`}
							>
								<span className={cn('size-1.5 shrink-0 rounded-full', active ? 'bg-primary' : 'bg-muted-foreground/45')} aria-hidden />
								<span className="outside-text min-w-0 truncate">{tab.title === '' ? t('explore.tabs.untitled') : tab.title}</span>
							</Button>
							{tabs.length > 1 ? (
								<Button type="button" variant="ghost" size="icon-sm" className="size-4 shrink-0 opacity-60 group-hover/tab:opacity-100 data-[selected]:opacity-100" data-selected={active || undefined} aria-label={t('explore.tabs.close')} onClick={() => onClose(tab.id)} data-testid={`explore-tab-close-${tab.id}`}>
									<X aria-hidden className="size-3" />
								</Button>
							) : null}
						</span>
					)
				})}
			</div>
			<Button type="button" variant="ghost" size="icon-sm" className="size-8 shrink-0 rounded-t-deck-control" aria-label={t('explore.tabs.open')} onClick={onOpen} data-testid="explore-tab-open">
				<Plus aria-hidden className="size-4" />
			</Button>
		</div>
	)
}
