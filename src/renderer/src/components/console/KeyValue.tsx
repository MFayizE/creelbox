import type {ReactNode} from 'react'
import {cn} from '@renderer/lib/utils.js'

export interface KeyValueProps {
	label: ReactNode
	// Omitted or null reads as "not set" rather than an empty right-hand side,
	// so a half-filled inspector still lines up and still says something.
	value?: ReactNode
	placeholder?: ReactNode
	testId?: string
	className?: string
}

// One fact in an inspector or a summary: its name on the start side, its value
// on the end, a rule beneath. A definition list is the honest markup for this,
// so a row renders `<dt>`/`<dd>` and the list wrapper below supplies the `<dl>`.
export function KeyValue({label, value, placeholder, testId, className}: KeyValueProps): ReactNode {
	const missing = value === undefined || value === null || value === ''
	return (
		<div className={cn('console-kv', className)} data-testid={testId}>
			{/* Never narrower than its longest word, or the word would run into the value. */}
			<dt className="text-subtle-foreground">{label}</dt>
			<dd className={cn('m-0 min-w-0 text-end font-semibold break-words', missing && 'font-normal text-subtle-foreground')}>{missing ? placeholder : value}</dd>
		</div>
	)
}

// Wraps a run of KeyValue rows. Nothing but the `<dl>` and the rule the last
// row should not draw.
export function KeyValueList({children, className, testId}: {children: ReactNode; className?: string; testId?: string}): ReactNode {
	return (
		<dl className={cn('console-kv-list m-0', className)} data-testid={testId}>
			{children}
		</dl>
	)
}
