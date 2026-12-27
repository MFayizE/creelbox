import {useEffect, useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {Gauge} from 'lucide-react'
import {formatLimitRateLabel} from '@shared/limitRate.js'
import {selectTotalTransferBps} from '../../store/queueTransfers.js'
import {useAppStore} from '../../store/useAppStore.js'
import {Button} from '../ui/button.js'
import {Popover, PopoverContent, PopoverTrigger} from '../ui/popover.js'
import {LimitRatePicker} from '../shared/LimitRatePicker.js'
import {formatTransferRate} from './queueFileSize.js'

// Seven readings, half a second apart, as the design sheet draws them: a little
// over three seconds of history, which is enough to see a rate steady or fall.
const POINTS = 7
const SAMPLE_MS = 500

/** The line, drawn over whatever the tallest reading is so the shape always fills it. */
function points(history: readonly number[]): string {
	const peak = Math.max(1, ...history)
	return history.map((value, index) => `${index * 9},${Math.round(16 - (value / peak) * 13)}`).join(' ')
}

/**
 * What the whole queue is moving, and the cap it is moving under.
 *
 * Sampled on a timer rather than on every store event: the feed reports several
 * times a second, and a sparkline wants readings at an even spacing, not one per
 * payload.
 */
export function QueueTransferPill(): ReactNode {
	const {t} = useTranslation()
	const limitRate = useAppStore(state => state.settings?.common.limitRate)
	const setLimitRate = useAppStore(state => state.setLimitRate)
	const hasTransferActivity = useAppStore(state => Object.keys(state.queueTransfers).length > 0 || state.queue.some(item => item.status === 'running'))
	const [history, setHistory] = useState<number[]>(() => Array.from({length: POINTS}, () => 0))

	useEffect(() => {
		if (!hasTransferActivity && history.every(value => value === 0)) return undefined
		const timer = window.setInterval(() => {
			setHistory(previous => [...previous.slice(1), selectTotalTransferBps(useAppStore.getState())])
		}, SAMPLE_MS)
		return () => window.clearInterval(timer)
	}, [hasTransferActivity, history])

	const current = history.at(-1) ?? 0
	const capped = limitRate?.trim() ? limitRate : undefined
	const limitLabel = capped ? formatLimitRateLabel(capped) : t('wizard.url.limitRate.off')

	return (
		<span className="inline-flex max-w-full items-center gap-2 rounded-deck-control border border-border bg-card px-2.5 py-1" data-testid="queue-transfer-pill">
			<svg width="54" height="18" viewBox="0 0 54 18" aria-hidden className="hidden shrink-0 sm:block">
				<polyline points={points(history)} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="text-selected-foreground" />
			</svg>
			<span className="outside-text min-w-16 whitespace-nowrap font-mono text-caption font-bold text-selected-foreground tabular-nums" data-testid="queue-transfer-rate">
				{formatTransferRate(current)}
			</span>
			<Popover>
				<PopoverTrigger
					render={
						<Button type="button" variant="outline" size="xs" className="gap-1 bg-secondary px-2 text-caption font-semibold whitespace-nowrap" aria-label={`${t('wizard.url.limitRate.label')}: ${limitLabel}`} data-testid="queue-speed-limit">
							<Gauge aria-hidden />
							{limitLabel}
						</Button>
					}
				/>
				<PopoverContent align="end" sideOffset={8} className="w-64 max-w-[calc(100vw-1.5rem)]">
					<LimitRatePicker value={capped} onChange={value => void setLimitRate(value)} />
				</PopoverContent>
			</Popover>
		</span>
	)
}
