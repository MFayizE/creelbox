import type {QueueItem} from '@shared/types.js'

interface PullOutcome {
	/** What was asked for, also what the list had already. */
	items: readonly QueueItem[]
	alreadyInList: number
	/** Links that could not be read. */
	failed: number
	/** The profile, or null if Interactive chose the format. */
	profileName: string | null
}

const downloads = (count: number): string => (count === 1 ? '1 download' : `${count} downloads`)

export const ALREADY_IN_LIST = 'This link is already in the list'

/** What a pull did, in one line: only what is new counts as queued. */
export function pullMessage({items, alreadyInList, failed, profileName}: PullOutcome): string {
	const added = items.length - alreadyInList
	if (added === 1 && alreadyInList === 0 && failed === 0) return profileName === null ? `Pulling: ${items[0].formatLabel}` : `Pulling with ${profileName}`
	return [`Queued ${downloads(added)}`, alreadyInList > 0 ? `${alreadyInList} ${alreadyInList === 1 ? 'is' : 'are'} already in the list` : '', failed > 0 ? `${failed} failed` : ''].filter(Boolean).join(' · ')
}
