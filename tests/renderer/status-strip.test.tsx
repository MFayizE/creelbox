import {render, screen} from '@testing-library/react'
import {beforeEach, describe, expect, it} from 'vite-plus/test'
import {StatusStrip} from '@renderer/components/layout/StatusStrip.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {makeItem} from '../shared/fixtures.js'

// The strip reports only what the renderer actually knows. Throughput, the
// tool versions and free disk space are not in the queue snapshot, so they are
// not here either -- a plausible-looking number would be worse than none.
describe('Console status strip', () => {
	beforeEach(() => {
		useAppStore.setState({queue: []})
	})

	// One line, in the same four readings the status pills give.
	it('reads the whole queue at a glance, zeroes included', () => {
		render(<StatusStrip />)

		expect(screen.getByTestId('console-status-summary')).toHaveTextContent('0 active • 0 paused • 0 completed • 0 failed')
	})

	it('counts a waiting row as active, as the pills do', () => {
		useAppStore.setState({queue: [makeItem({id: 'a', title: 'A', status: 'running'}), makeItem({id: 'b', title: 'B', status: 'running'}), makeItem({id: 'c', title: 'C', status: 'pending'})]})

		render(<StatusStrip />)

		expect(screen.getByTestId('console-status-summary')).toHaveTextContent('3 active • 0 paused • 0 completed • 0 failed')
	})

	it('reports paused, finished and failed work in the one line', () => {
		useAppStore.setState({queue: [makeItem({id: 'a', title: 'A', status: 'paused-held'}), makeItem({id: 'b', title: 'B', status: 'done'}), makeItem({id: 'c', title: 'C', status: 'done'}), makeItem({id: 'd', title: 'D', status: 'error'})]})

		render(<StatusStrip />)

		expect(screen.getByTestId('console-status-summary')).toHaveTextContent('0 active • 1 paused • 2 completed • 1 failed')
	})
})
