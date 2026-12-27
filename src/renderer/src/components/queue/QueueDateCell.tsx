import {memo, type ReactNode} from 'react'
import type {TFunction} from 'i18next'
import {i18next} from '@shared/i18n/index.js'
import {formatDateTime} from '@renderer/lib/dateTimeFormat.js'

export const QueueDateCell = memo(function QueueDateCell({value, t}: {value: string | null; t: TFunction}): ReactNode {
	return <span className="block truncate text-caption text-muted-foreground">{formatDateTime(value, i18next.language) ?? t('queue.table.notAvailable')}</span>
})
