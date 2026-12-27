import {render, screen, within} from '@testing-library/react'
import {describe, expect, it, vi} from 'vite-plus/test'
import {DeckPullsTray} from '@renderer/components/wizard/DeckPullsTray.js'
import {makeItem} from '../shared/fixtures.js'

// The tray on the start page says what became of each download, not only how
// far it got: a failed one used to be a bar at 0%.
describe('the tray of downloads on the start page', () => {
	it('gives a running row its progress, and any other row its status', () => {
		render(
			<DeckPullsTray
				items={[
					makeItem({id: 'going', title: 'Going', status: 'running', progressPercent: 42}),
					makeItem({id: 'broken', title: 'Broken', status: 'error', error: {kind: 'network', raw: 'offline'}}),
					makeItem({id: 'stopped', title: 'Stopped', status: 'cancelled'}),
					makeItem({id: 'ready', title: 'Ready', status: 'done', progressPercent: 100})
				]}
				onClearCompleted={vi.fn()}
				onOpenQueue={vi.fn()}
			/>
		)
		const row = (id: string): HTMLElement => screen.getByTestId(`deck-pull-${id}`)

		expect(row('going')).toHaveTextContent('42%')
		expect(within(row('going')).getByRole('progressbar', {name: 'Going'})).toBeInTheDocument()
		expect(row('broken')).toHaveTextContent('Network error')
		expect(row('broken')).toHaveTextContent('Error')
		expect(row('stopped')).toHaveTextContent('Cancelled')
		expect(row('ready')).toHaveTextContent('Done')
		for (const id of ['broken', 'stopped', 'ready']) expect(within(row(id)).queryByRole('progressbar')).toBeNull()
	})
})
