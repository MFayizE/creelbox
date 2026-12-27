import {useEffect, useState} from 'react'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {QueueItem} from '@shared/types.js'
import {CreelboxEngine} from '../bridge/androidEnginePlugin.js'
import {newestFirst, withAddedRows} from './queueRows.js'

/** The list of downloads as it is shown, kept up to date by the queue. */
export function useQueueRows({showWarning}: {showWarning: (msg: string) => void}): readonly QueueItem[] {
	const [items, setItems] = useState<QueueItem[]>([])

	useEffect(() => {
		let closed = false
		const {cmd, events} = window.appApi.queue
		void cmd.getSnapshot().then(res => {
			if (!res.ok || closed) return
			setItems(newestFirst(res.data.items))
			const activeJobIds = res.data.items.filter(item => item.status !== QUEUE_STATUS.done && item.status !== QUEUE_STATUS.cancelled).map(item => item.id)
			void CreelboxEngine.pruneOrphanStaging?.({activeJobIds}).catch(() => undefined)
		})
		const stops = [
			events.onAdded(({items: added}) => setItems(prev => withAddedRows(prev, added))),
			events.onUpdated(({item}) => setItems(prev => prev.map(row => (row.id === item.id ? {...item, title: item.title || row.title, thumbnail: item.thumbnail || row.thumbnail} : row)))),
			events.onRemoved(({itemId}) => setItems(prev => prev.filter(row => row.id !== itemId))),
			events.onSaveFailed?.(() => showWarning("Couldn't save your download list. New downloads may be missing after a restart. Clear finished ones to make room."))
		]
		return () => {
			closed = true
			for (const stop of stops) stop?.()
		}
	}, [showWarning])

	return items
}
