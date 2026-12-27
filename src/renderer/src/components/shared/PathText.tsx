import type {ReactNode} from 'react'

// A folder or file path. Always read left to right: in a right-to-left language
// the "~/" of "~/Downloads" would otherwise be drawn at the other end. The element
// around it keeps its own side and its own way of cutting long text.
export function PathText({children}: {children: string}): ReactNode {
	return <bdi dir="ltr">{children}</bdi>
}
