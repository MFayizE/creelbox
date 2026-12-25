import {memo, useEffect, useRef, useState, type PointerEvent, type ReactNode} from 'react'
import {X} from 'lucide-react'

interface BottomSheetProps {
	open: boolean
	title: string
	onClose: () => void
	children: ReactNode
	footer?: ReactNode
}

export const BottomSheet = memo(function BottomSheet({open, title, onClose, children, footer}: BottomSheetProps): ReactNode {
	const [dragY, setDragY] = useState(0)
	const dragRef = useRef<{active: boolean; startY: number; startT: number}>({active: false, startY: 0, startT: 0})
	const sheetRef = useRef<HTMLDivElement>(null)
	const openerRef = useRef<HTMLElement | null>(null)

	useEffect(() => {
		if (!open) return
		const prev = document.activeElement instanceof HTMLElement ? document.activeElement : null
		openerRef.current = prev
		sheetRef.current?.focus({preventScroll: true})
		return () => {
			if (openerRef.current && openerRef.current.isConnected) {
				openerRef.current.focus({preventScroll: true})
			}
			openerRef.current = null
		}
	}, [open])

	if (!open) return null

	function onPointerDown(e: PointerEvent<HTMLDivElement>): void {
		if ((e.target as HTMLElement).closest('button')) return
		dragRef.current = {active: true, startY: e.clientY, startT: performance.now()}
		e.currentTarget.setPointerCapture(e.pointerId)
	}

	function onPointerMove(e: PointerEvent<HTMLDivElement>): void {
		if (!dragRef.current.active) return
		setDragY(Math.max(0, e.clientY - dragRef.current.startY))
	}

	function onPointerEnd(): void {
		if (!dragRef.current.active) return
		dragRef.current.active = false
		const dt = Math.max(1, performance.now() - dragRef.current.startT)
		const velocity = dragY / dt
		if (dragY > 90 || velocity > 0.55) {
			setDragY(0)
			onClose()
		} else {
			setDragY(0)
		}
	}

	return (
		<div
			className="cb-sheet-bg"
			role="presentation"
			onClick={e => {
				if (e.target === e.currentTarget) onClose()
			}}
		>
			<div ref={sheetRef} tabIndex={-1} className="cb-sheet" role="dialog" aria-modal="true" aria-label={title} style={dragY > 0 ? {transform: `translateY(${dragY}px)`, transition: 'none', outline: 'none'} : {outline: 'none'}}>
				<div className="cb-sheet-drag" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}>
					<div className="cb-sheet-handle" aria-hidden />
					<div className="cb-sheet-head">
						<strong style={{fontSize: '16.5px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{title}</strong>
						<button type="button" className="cb-ic-btn" onClick={onClose} aria-label="Close">
							<X size={20} aria-hidden />
						</button>
					</div>
				</div>
				<div className="cb-sheet-body">{children}</div>
				{footer ? <div className="cb-sheet-foot">{footer}</div> : null}
			</div>
		</div>
	)
})
