import type {ReactNode} from 'react'
import {RailCue} from '../shared/RailCue.js'

interface Props {
	visible: boolean
	message: string
}

// Points at Settings on the rail, where the feedback button lives.
export function FeedbackNudge({visible, message}: Props): ReactNode {
	if (!visible) return null

	return <RailCue testId="feedback-nudge">{message}</RailCue>
}
