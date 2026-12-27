import type {ReactNode} from 'react'
import {X} from 'lucide-react'
import {cn} from '@renderer/lib/utils.js'
import {Button} from '../ui/button.js'

export interface InspectorProps {
	// Named by the thing being inspected, not by the word "Inspector": the panel
	// is the detail of whatever the table has selected.
	//
	// `heading` rather than `title`, because a React prop called `title` reaches
	// a DOM element as the native tooltip attribute and draws a second, unstyled
	// bubble beside the app's own. `no-native-title` enforces it.
	heading: ReactNode
	subheading?: ReactNode
	children: ReactNode
	// Actions on the inspected thing. Pinned to the foot, outside the scroll, so
	// they stay reachable however long the body runs.
	footer?: ReactNode
	onClose?: () => void
	closeLabel?: string
	label: string
	testId?: string
	className?: string
}

// The Console's right-hand column: what the table's selected row actually is.
// Header and footer are fixed and only the body scrolls, which is what `min-h-0`
// buys here — without it the column grows to fit its contents and the footer is
// pushed out of the window.
//
// An `aside` with a name, because it is a landmark a screen-reader user should
// be able to jump to: the table says which row, the inspector says what it is.
export function Inspector({heading, subheading, children, footer, onClose, closeLabel, label, testId, className}: InspectorProps): ReactNode {
	return (
		<aside aria-label={label} className={cn('console-side flex min-h-0 min-w-0 flex-col', className)} data-testid={testId}>
			<header className="flex shrink-0 items-start justify-between gap-2 border-b border-border px-4 py-3.5">
				<div className="min-w-0 flex-1">
					<h3 className="outside-text m-0 line-clamp-2 text-base leading-tight font-semibold">{heading}</h3>
					{subheading ? <p className="outside-text m-0 mt-1 truncate text-xs text-subtle-foreground">{subheading}</p> : null}
				</div>
				{onClose ? (
					<Button type="button" variant="ghost" size="icon-xs" aria-label={closeLabel} onClick={onClose} data-testid={testId ? `${testId}-close` : undefined}>
						<X aria-hidden />
					</Button>
				) : null}
			</header>
			<div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
			{footer ? <footer className="flex shrink-0 flex-wrap gap-2 border-t border-border bg-secondary/75 px-3.5 py-3">{footer}</footer> : null}
		</aside>
	)
}
