import type {ReactNode} from 'react'
import {cn} from '@renderer/lib/utils.js'
import {SpeechBubble} from './SpeechBubble.js'
import {useWidthBreakpoint} from './useWidthBreakpoint.js'

// Up to here the rail is a bar along the bottom (Tailwind's `max-sm`).
const BAR_MAX_WIDTH = 639
const BAR_BREAKPOINTS = [BAR_MAX_WIDTH]

/**
 * A speech bubble that points at a destination of the rail: beside it, or above
 * it where the rail is the bar along the bottom.
 *
 * `w-max` because the containing block is the destination: absolutely
 * positioned, the bubble would otherwise shrink to wrap inside 42px and read as
 * a column one word wide.
 */
export function RailCue({testId, children}: {testId: string; children: ReactNode}): ReactNode {
	const isBar = useWidthBreakpoint(BAR_BREAKPOINTS) <= BAR_MAX_WIDTH
	return (
		<div className={cn('pointer-events-none absolute z-30 flex', isBar ? 'end-0 bottom-full mb-2' : 'start-full top-1/2 ms-2 -translate-y-1/2')} data-testid={testId}>
			<div className={cn('nudge-in pointer-events-auto w-max', isBar ? 'max-w-64' : 'max-w-[min(20rem,calc(100vw-5rem))]')}>
				<SpeechBubble tail={isBar ? 'bottom' : 'start'}>{children}</SpeechBubble>
			</div>
		</div>
	)
}
