import {cleanup, render, screen} from '@testing-library/react'
import {afterEach, describe, expect, it} from 'vite-plus/test'
import {CardTitle} from '@renderer/components/ui/card.js'
import {EmptyTitle} from '@renderer/components/ui/empty.js'
import {StepError} from '@renderer/components/wizard/StepError.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {runAxeAudit} from '../helpers/axe.js'

afterEach(() => {
	cleanup()
})

describe('IMP-053 wizard accessibility & heading semantics (M-109, M-289)', () => {
	it('gives StepError a focusable level-2 heading, alert message, and zero axe violations', async () => {
		useAppStore.setState({wizardError: {kind: 'other', code: 'unknown', message: 'Connection timed out'}, wizardUrl: 'https://example.com/video'})
		const {container} = render(<StepError />)

		const heading = screen.getByRole('heading', {level: 2})
		expect(heading).toHaveAttribute('data-wizard-step-heading')
		expect(heading).toHaveAttribute('tabindex', '-1')
		expect(screen.getByTestId('error-message')).toHaveAttribute('role', 'alert')

		const results = await runAxeAudit(container)
		expect(results.violations).toEqual([])
	})

	it('allows CardTitle and EmptyTitle to render semantic heading levels', () => {
		render(
			<div>
				<CardTitle as="h3">Card heading</CardTitle>
				<EmptyTitle as="h2">Empty heading</EmptyTitle>
			</div>
		)
		expect(screen.getByRole('heading', {level: 3, name: 'Card heading'})).toBeInTheDocument()
		expect(screen.getByRole('heading', {level: 2, name: 'Empty heading'})).toBeInTheDocument()
	})
})
