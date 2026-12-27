import {useEffect, useEffectEvent, useState, type KeyboardEvent} from 'react'

interface FieldDraftOptions {
	stored: string
	save: (next: string) => void
	// A value it refuses stays in the field, marked `rejected`, until it is edited.
	accepts?: (next: string) => boolean
}

export interface FieldDraft {
	value: string
	rejected: boolean
	change: (next: string) => void
	commit: () => void
	discard: () => void
	onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
}

// A settings field that saves when the user is done with it: on Enter, on
// leaving the field, and when the field goes away. Escape brings the stored
// value back. Saving every key instead would put half-typed values to use, and
// the stored value main answers with would replace what was typed meanwhile.
export function useFieldDraft({stored, save, accepts}: FieldDraftOptions): FieldDraft {
	const [draft, setDraft] = useState<string | undefined>(undefined)
	const [rejected, setRejected] = useState(false)

	function change(next: string): void {
		setDraft(next)
		setRejected(false)
	}

	function discard(): void {
		setDraft(undefined)
		setRejected(false)
	}

	function commit(): void {
		if (draft === undefined) return
		if (accepts && !accepts(draft)) {
			setRejected(true)
			return
		}
		discard()
		if (draft !== stored) save(draft)
	}

	function onKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
		if (event.key === 'Enter') {
			event.preventDefault()
			commit()
		} else if (event.key === 'Escape' && draft !== undefined) {
			event.preventDefault()
			event.stopPropagation()
			discard()
		}
	}

	const commitOnLeave = useEffectEvent(commit)
	useEffect(() => () => commitOnLeave(), [])

	return {value: draft ?? stored, rejected, change, commit, discard, onKeyDown}
}
