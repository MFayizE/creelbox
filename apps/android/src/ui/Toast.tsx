import type {ReactNode} from 'react'
import type {ToastMessage} from './useToast.js'

interface ToastProps {
	toast: ToastMessage
	inExplore: boolean
	onHide: () => void
	onDismiss: () => void
}

export function Toast({toast, inExplore, onHide, onDismiss}: ToastProps): ReactNode {
	const {msg, undo, persistent} = toast
	return (
		<div className={inExplore ? 'cb-toast in-explore' : 'cb-toast'} role="status" aria-live="polite">
			<span>{msg}</span>
			{undo ? (
				<button
					type="button"
					className="cb-snack-undo"
					onClick={() => {
						onHide()
						undo()
					}}
				>
					Undo
				</button>
			) : persistent ? (
				<button type="button" className="cb-snack-undo" onClick={onDismiss}>
					Dismiss
				</button>
			) : null}
		</div>
	)
}
