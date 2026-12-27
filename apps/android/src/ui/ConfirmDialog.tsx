import type {ReactNode} from 'react'

export interface ConfirmRequest {
	title: string
	message: string
	cancelLabel: string
	confirmLabel: string
	onConfirm: () => void
}

/** The question before something is lost for good. */
export function ConfirmDialog({request, onClose}: {request: ConfirmRequest; onClose: () => void}): ReactNode {
	return (
		<div
			className="cb-dialog-bg"
			role="presentation"
			onClick={e => {
				if (e.target === e.currentTarget) onClose()
			}}
		>
			<div className="cb-dialog" role="alertdialog" aria-modal="true" aria-label={request.title}>
				<strong style={{fontSize: '17px', fontWeight: 800}}>{request.title}</strong>
				<p style={{fontSize: '13.5px', color: 'var(--fg-2)', lineHeight: 1.5, margin: 0}}>{request.message}</p>
				<div style={{display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '4px'}}>
					<button type="button" className="cb-btn-tonal" onClick={onClose}>
						{request.cancelLabel}
					</button>
					<button
						type="button"
						className="cb-btn-danger"
						onClick={() => {
							onClose()
							request.onConfirm()
						}}
					>
						{request.confirmLabel}
					</button>
				</div>
			</div>
		</div>
	)
}
