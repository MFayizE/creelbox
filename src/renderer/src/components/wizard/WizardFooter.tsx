import type {ReactNode} from 'react'
import {Separator} from '../ui/separator.js'

interface WizardFooterProps {
	children: ReactNode
	info?: ReactNode
	extraAbove?: ReactNode
	stepHint?: ReactNode
}

export function WizardFooter({children, info, extraAbove, stepHint}: WizardFooterProps): ReactNode {
	return (
		<div className="wizard-footer-surface sticky bottom-0 z-10 -mx-4 sm:-mx-6">
			{extraAbove ? (
				<div className="px-6">
					{/* The band pads both edges, so its lines sit centred above the divider; with nothing in it, it takes no room. */}
					<div className="mx-auto flex max-w-(--wizard-column) flex-col gap-1.5 py-2 empty:hidden">{extraAbove}</div>
				</div>
			) : null}
			<Separator className="wizard-footer-divider my-0 w-full" />
			<div className="mx-auto box-content flex max-w-(--wizard-column) flex-wrap items-center justify-between gap-x-3 gap-y-2 px-6 py-3">
				{/* Sized by its text, so facts that do not fit beside the buttons take a line of their own. */}
				<div className="flex min-w-0 grow flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
					{stepHint ? <span className="shrink-0 text-xs font-medium text-subtle-foreground tabular-nums">{stepHint}</span> : null}
					{info}
				</div>
				<div className="ms-auto flex flex-wrap items-center justify-end gap-2">{children}</div>
			</div>
		</div>
	)
}
