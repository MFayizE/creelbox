import {useCallback} from 'react'
import {QUEUE_STATUS} from '@shared/schemas.js'
import type {HeldProbe, QueueItem, SiteCooldown} from '@shared/types.js'
import {i18next} from '@shared/i18n/index.js'
import {requestSiteFor} from '@shared/sites/index.js'
import {useAppStore} from '../../store/useAppStore.js'
import {cooldownEndLabel, siteLabel, useRunningCooldowns} from '../shared/useRunningCooldowns.js'

// A row main holds for a rate-limit cooldown: the site it waits on and until
// when, and which hint explains it. A probing row waits only while probe slots
// hold its probe, on the site a redirect may have led it to. A queued row waits
// whenever its link's site cools down (QueueSiteCooldown), unless the whole
// queue is paused and would not start it anyway. Null for any other row.
export interface SiteWait {
	site: string
	time: string
	hint: 'queue.item.waitingHint' | 'queue.item.waitingHintDownload' | 'queue.item.waitingHintSignedIn'
}

function waitingFor(item: QueueItem, heldProbes: readonly HeldProbe[], cooldowns: readonly SiteCooldown[], schedulerPaused: boolean): SiteWait | null {
	const waits = (site: string | undefined, hint: SiteWait['hint']): SiteWait | null => {
		const cooldown = site === undefined ? undefined : cooldowns.find(entry => entry.site === site)
		return cooldown ? {site: siteLabel(cooldown.site), time: cooldownEndLabel(cooldown, i18next.language), hint} : null
	}
	if (item.status === QUEUE_STATUS.probing) return waits(heldProbes.find(probe => probe.owner === item.id)?.site, 'queue.item.waitingHint')
	if (item.status === QUEUE_STATUS.pending && !schedulerPaused) {
		const cooldown = waits(requestSiteFor(item.url), 'queue.item.waitingHintDownload')
		if (cooldown) return cooldown
		if (item.signedInWait) return {site: siteLabel(item.signedInWait.site), time: cooldownEndLabel({site: item.signedInWait.site, until: new Date(item.signedInWait.until).toISOString(), evidence: 'rateLimited'}, i18next.language), hint: 'queue.item.waitingHintSignedIn'}
	}
	return null
}

/** Reads, for any row, which site's cooldown it waits out. One reading serves a whole list. */
export function useSiteWaits(): (item: QueueItem) => SiteWait | null {
	const siteCooldowns = useRunningCooldowns()
	const heldProbes = useAppStore(state => state.heldProbes)
	const schedulerPaused = useAppStore(state => state.schedulerPaused)
	return useCallback((item: QueueItem) => waitingFor(item, heldProbes, siteCooldowns, schedulerPaused), [heldProbes, schedulerPaused, siteCooldowns])
}
