import {fireEvent, render, screen} from '@testing-library/react'
import {describe, expect, it, vi} from 'vite-plus/test'
import {ErrorBoundary} from '@renderer/components/shared/ErrorBoundary.js'

function BrokenTab(): never {
	throw new Error('render boom')
}

describe('ErrorBoundary (M-061)', () => {
	it('contains a render crash to its boundary and keeps siblings alive', () => {
		const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined)
		const onSaveDiagnostics = vi.fn()
		const onReload = vi.fn()

		render(
			<div>
				<ErrorBoundary scope="tab" onReload={onReload} onSaveDiagnostics={onSaveDiagnostics}>
					<BrokenTab />
				</ErrorBoundary>
				<div data-testid="healthy-sibling">Still working</div>
			</div>
		)

		expect(screen.getByTestId('error-boundary-fallback')).toBeInTheDocument()
		expect(screen.getByTestId('healthy-sibling')).toHaveTextContent('Still working')

		fireEvent.click(screen.getByRole('button', {name: /reload/i}))
		expect(onReload).toHaveBeenCalledTimes(1)

		fireEvent.click(screen.getByRole('button', {name: /save diagnostics/i}))
		expect(onSaveDiagnostics).toHaveBeenCalledTimes(1)

		consoleError.mockRestore()
	})
})
