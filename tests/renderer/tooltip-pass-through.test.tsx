import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it} from 'vite-plus/test'
import {Hint} from '@renderer/components/shared/Hint.js'
import {TooltipProvider} from '@renderer/components/ui/tooltip.js'
import {movePointerOntoTooltip} from '../shared/tooltipPointer.js'

// Tooltips stay open and selectable when the pointer moves onto them (IMP-054, M-291).
describe('tooltips', () => {
	it('allow the pointer onto them and keep their text selectable', async () => {
		render(
			<TooltipProvider>
				<Hint label="Saved order">
					<button type="button">Trigger</button>
				</Hint>
			</TooltipProvider>
		)
		fireEvent.mouseEnter(screen.getByRole('button', {name: 'Trigger'}))

		const popup = (await screen.findByText('Saved order')).closest('[data-slot="tooltip-content"]')
		expect(popup).toHaveClass('pointer-events-auto', 'select-text')
	})

	it('stay open when the pointer moves from the trigger onto them', async () => {
		render(
			<TooltipProvider>
				<Hint label="Saved order">
					<button type="button">Trigger</button>
				</Hint>
			</TooltipProvider>
		)
		await movePointerOntoTooltip(screen.getByRole('button', {name: 'Trigger'}), 'Saved order')

		expect(screen.queryByText('Saved order')).toBeInTheDocument()
	})
})
