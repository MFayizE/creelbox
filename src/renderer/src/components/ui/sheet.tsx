'use client'

import type {ComponentProps, ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {Dialog as DialogPrimitive} from '@base-ui/react/dialog'
import {XIcon} from 'lucide-react'

import {cn} from '@renderer/lib/utils.js'
import {Button} from '@renderer/components/ui/button.js'
import {DialogOverlay, DialogPortal} from '@renderer/components/ui/dialog.js'

// A panel that comes in from the edge of the window rather than the middle of
// it: the same dialog underneath, so focus, escape and the backdrop behave as
// they do everywhere else. It is for editing something the screen behind is
// still about, where losing sight of that screen would cost more than the room
// a centred dialog buys.
function Sheet({...props}: DialogPrimitive.Root.Props): ReactNode {
	return <DialogPrimitive.Root data-slot="sheet" {...props} />
}

function SheetContent({children, className, showCloseButton = true, overlayTestId, ...props}: DialogPrimitive.Popup.Props & {showCloseButton?: boolean; overlayTestId?: string}): ReactNode {
	const {t} = useTranslation()

	return (
		<DialogPortal>
			<DialogOverlay data-testid={overlayTestId} />
			<DialogPrimitive.Popup
				data-slot="sheet-content"
				className={cn('sheet-panel fixed inset-y-0 end-0 z-50 flex w-full max-w-[min(37.5rem,calc(100%-3rem))] flex-col border-s border-border-strong bg-card text-sm text-card-foreground outline-none transition-transform duration-200 ease-out data-closed:translate-x-full rtl:data-closed:-translate-x-full', className)}
				{...props}
			>
				{children}
				{showCloseButton ? (
					<DialogPrimitive.Close
						render={
							<Button type="button" variant="ghost" size="icon-sm" className="absolute end-[18px] top-[15px]" aria-label={t('common.close')} data-testid="sheet-close">
								<XIcon aria-hidden />
							</Button>
						}
					/>
				) : null}
			</DialogPrimitive.Popup>
		</DialogPortal>
	)
}

function SheetHeader({className, ...props}: ComponentProps<'div'>): ReactNode {
	return <div data-slot="sheet-header" className={cn('flex shrink-0 flex-col gap-1 border-b border-border px-[22px] py-[18px] pe-12', className)} {...props} />
}

// The panel's own footer: its surface steps away from the body, as the deck's
// dock does, so the actions read as a strip rather than as the last card.
function SheetFooter({className, ...props}: ComponentProps<'div'>): ReactNode {
	return <div data-slot="sheet-footer" className={cn('flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-secondary px-[22px] py-3.5', className)} {...props} />
}

function SheetTitle({className, ...props}: DialogPrimitive.Title.Props): ReactNode {
	return <DialogPrimitive.Title data-slot="sheet-title" className={cn('text-base font-bold', className)} {...props} />
}

function SheetDescription({className, ...props}: DialogPrimitive.Description.Props): ReactNode {
	return <DialogPrimitive.Description data-slot="sheet-description" className={cn('text-xs text-muted-foreground', className)} {...props} />
}

export {Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle}
