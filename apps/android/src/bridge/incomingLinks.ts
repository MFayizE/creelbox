import {handedOverLink, parseCreelboxLink} from '@shared/creelboxLink.js'
import type {SharedIntentPayload} from './insetsPlugin.js'

export const MAX_WAITING_LINKS = 8

/**
 * The web link another app handed over, or null when there is none to use. Any app or page can send one, so it is
 * all they can set: a creelbox link with anything beside it is dropped whole.
 */
export function linkFrom({url, source}: SharedIntentPayload): string | null {
	if (source === 'share') return handedOverLink(url.trim())
	const parsed = parseCreelboxLink(url.trim())
	return parsed.ok ? parsed.url : null
}

/** Adds a link to those the user has still to answer. The one on the screen is the first and stays. */
export function withWaitingLink(waiting: readonly string[], link: string): readonly string[] {
	if (waiting.includes(link)) return waiting
	const next = [...waiting, link]
	return next.length > MAX_WAITING_LINKS ? next.toSpliced(1, 1) : next
}

/** Holds links until the page listens. The newest few wait, each once: a flood of them must not pile up. */
export class IncomingLinks {
	private readonly waiting = new Set<string>()
	private readonly listeners = new Set<(url: string) => void>()

	receive(payload: SharedIntentPayload): void {
		const link = linkFrom(payload)
		if (link === null) {
			console.warn(`[creelbox:android] Ignored a ${payload.source} without a usable link`)
			return
		}
		this.waiting.delete(link)
		this.waiting.add(link)
		for (const oldest of this.waiting) {
			if (this.waiting.size <= MAX_WAITING_LINKS) break
			this.waiting.delete(oldest)
		}
		if (this.listeners.size > 0) this.flush()
	}

	listen(listener: (url: string) => void): () => void {
		this.listeners.add(listener)
		return () => void this.listeners.delete(listener)
	}

	flush(): void {
		if (this.listeners.size === 0) return
		const links = [...this.waiting]
		this.waiting.clear()
		for (const link of links) for (const listener of this.listeners) listener(link)
	}
}
