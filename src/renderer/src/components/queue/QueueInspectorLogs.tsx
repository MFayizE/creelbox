import {useEffect, useRef, useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {Copy} from 'lucide-react'
import type {QueueItem} from '@shared/types.js'
import {QUEUE_STATUS} from '@shared/schemas.js'
import {useCopyFeedback} from '../shared/useCopyFeedback.js'
import {Button} from '../ui/button.js'
import {Spinner} from '../ui/spinner.js'

const COPIED_MS = 1600
// How often the lines are read again while the download adds to them.
const REFRESH_MS = 2_000

/**
 * What this download has said, as it said it.
 *
 * Asked for when the tab is opened, and again now and then while the download
 * runs, rather than streamed: a log is read when something has gone wrong, which
 * is rare, and the lines are already in the main process. It is not kept across restarts, so a row that has not run in
 * this session says so rather than showing an empty box.
 */
export function QueueInspectorLogs({item}: {item: QueueItem}): ReactNode {
	const {t} = useTranslation()
	const [lines, setLines] = useState<string[] | null>(null)
	const {copied, markCopied} = useCopyFeedback(COPIED_MS)

	// Keyed on the row: React remounts this on a different one, so the lines
	// never belong to the row before it. A change of status reads them once more:
	// the last ones say how it ended.
	useEffect(() => {
		let live = true
		const read = (): void =>
			void window.appApi.queue.cmd.getLog({itemId: item.id}).then(result => {
				if (live) setLines(previous => (result.ok ? result.data : (previous ?? [])))
			})
		read()
		const timer = item.status === QUEUE_STATUS.running ? window.setInterval(read, REFRESH_MS) : undefined
		return () => {
			live = false
			window.clearInterval(timer)
		}
	}, [item.id, item.status])

	// New lines arrive at the end: stay with them for a reader who is there.
	const logRef = useRef<HTMLPreElement>(null)
	const atEndRef = useRef(true)
	useEffect(() => {
		const log = logRef.current
		if (log && atEndRef.current) log.scrollTop = log.scrollHeight
	}, [lines])

	if (lines === null) return <Spinner className="mx-auto my-4" data-testid="queue-inspector-logs-loading" />

	if (lines.length === 0) {
		return (
			<p className="m-0 text-sm text-subtle-foreground" data-testid="queue-inspector-no-logs">
				{t('queue.inspector.noLogs')}
			</p>
		)
	}

	return (
		<div className="flex min-h-0 flex-col gap-2.5">
			<pre
				ref={logRef}
				onScroll={event => {
					const {scrollTop, scrollHeight, clientHeight} = event.currentTarget
					atEndRef.current = scrollHeight - scrollTop - clientHeight < 8
				}}
				className="m-0 max-h-80 overflow-auto rounded-deck-control border border-border bg-input p-3 font-mono text-caption leading-relaxed break-all whitespace-pre-wrap text-muted-foreground"
				data-testid="queue-inspector-logs"
			>
				{lines.join('\n')}
			</pre>
			<Button
				type="button"
				variant="outline"
				size="sm"
				className="justify-center"
				onClick={() => {
					void navigator.clipboard.writeText(lines.join('\n'))
					markCopied(true)
				}}
				data-testid="queue-inspector-copy-logs"
			>
				<Copy aria-hidden />
				{copied ? t('queue.inspector.copied') : t('queue.inspector.copyLogs')}
			</Button>
		</div>
	)
}
