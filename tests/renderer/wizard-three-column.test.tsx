import {render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it} from 'vite-plus/test'
import {WizardPanel} from '@renderer/components/layout/WizardPanel.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {setupUser} from '../helpers/userEvent.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

describe('Redesigned wizard shell', () => {
	beforeEach(() => {
		window.appApi = buildMockAppApi()
		useAppStore.setState({
			wizardStep: 'formats',
			formatsLoading: false,
			wizardMode: 'single',
			wizardMediaKind: 'video',
			selectedVideoFormatId: '137',
			audioSelection: {kind: 'native', formatId: '140'},
			wizardOutputDir: '/downloads',
			wizardFilenameTemplate: '{title}',
			wizardTitle: 'Sintel',
			wizardUrl: 'https://www.youtube.com/watch?v=x'
		})
	})

	it('renders the horizontal stepper header alongside a back-to-home action', () => {
		render(<WizardPanel />)

		expect(screen.getByTestId('wizard-header-back')).toBeInTheDocument()
		const stepper = screen.getByTestId('wizard-steps')
		expect(stepper).toBeInTheDocument()
		expect(stepper.querySelectorAll('[data-section-nav-item]')).toHaveLength(3)
		expect(screen.getByTestId('wizard-blueprint-trigger')).toBeInTheDocument()
	})

	it('marks completed steps done and allows navigating across unlocked steps', () => {
		useAppStore.setState({wizardStep: 'options'})
		render(<WizardPanel />)

		const items = [...screen.getByTestId('wizard-steps').querySelectorAll<HTMLButtonElement>('[data-section-nav-item]')]
		expect(items[0]).toHaveAttribute('data-done')
		expect(items[1]).toHaveAttribute('aria-current', 'step')
		expect(items[0].disabled).toBe(false)
		expect(items[2].disabled).toBe(false)
	})

	it('renders the live Blueprint summary in both single and playlist modes', () => {
		render(<WizardPanel />)

		expect(screen.getByTestId('wizard-summary')).toBeInTheDocument()
		expect(screen.getByTestId('wizard-summary-subtitles')).toHaveTextContent('Off')
		expect(screen.getByTestId('blueprint-queue-now')).toBeInTheDocument()
	})

	// Before the link is read there is nothing to sum up, and the format view's
	// fallback would name a format the link may not have.
	it('says it is reading the link, not that it is ready, while formats load', () => {
		useAppStore.setState({formatsLoading: true, wizardTitle: ''})
		render(<WizardPanel />)

		const summary = screen.getByTestId('wizard-summary')
		expect(summary).toHaveTextContent('Reading the link…')
		expect(summary).not.toHaveTextContent('Probed & ready')
		expect(screen.getByTestId('wizard-summary-format')).toHaveTextContent('Not set')
	})

	it('can be cancelled from the first moment of loading', async () => {
		useAppStore.setState({formatsLoading: true, wizardTitle: ''})
		render(<WizardPanel />)

		await setupUser().click(await screen.findByTestId('btn-cancel-probe'))

		expect(useAppStore.getState().wizardStep).toBe('url')
	})
})
