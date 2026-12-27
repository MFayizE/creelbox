import {memo, type ReactNode} from 'react'
import {Hint} from '../shared/Hint.js'
import {PathText} from '../shared/PathText.js'

export const QueueMetadataCell = memo(function QueueMetadataCell({value, className, path = false}: {value: string; className: string; path?: boolean}): ReactNode {
	return (
		<Hint label={value} reveal>
			<span className={className}>{path ? <PathText>{value}</PathText> : value}</span>
		</Hint>
	)
})
