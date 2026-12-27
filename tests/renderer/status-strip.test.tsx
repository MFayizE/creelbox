import {render, screen, waitFor} from '@testing-library/react'
import {beforeEach, describe, expect, it} from 'vite-plus/test'
import {defaultAppSettings} from '@shared/constants.js'
import {StatusStrip} from '@renderer/components/layout/StatusStrip.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {setupUser} from '../helpers/userEvent.js'
import {makeItem} from '../shared/fixtures.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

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

		expect(screen.getByTestId('console-status-summary')).toHaveTextContent('0 active • 0 paused • 0 completed • 0 errors')
	})

	it('counts a waiting row as active, as the pills do', () => {
		useAppStore.setState({queue: [makeItem({id: 'a', title: 'A', status: 'running'}), makeItem({id: 'b', title: 'B', status: 'running'}), makeItem({id: 'c', title: 'C', status: 'pending'})]})

		render(<StatusStrip />)

		expect(screen.getByTestId('console-status-summary')).toHaveTextContent('3 active • 0 paused • 0 completed • 0 errors')
	})

	it('reports paused, finished and failed work in the one line', () => {
		useAppStore.setState({queue: [makeItem({id: 'a', title: 'A', status: 'paused-held'}), makeItem({id: 'b', title: 'B', status: 'done'}), makeItem({id: 'c', title: 'C', status: 'done'}), makeItem({id: 'd', title: 'D', status: 'error'})]})

		render(<StatusStrip />)

		expect(screen.getByTestId('console-status-summary')).toHaveTextContent('0 active • 1 paused • 2 completed • 1 errors')
	})
})

// The strip is on screen in every step of the download wizard, which has no
// Profiles screen to go to.
describe('Profile menu of the status strip', () => {
	beforeEach(() => {
		window.appApi = buildMockAppApi()
		window.history.replaceState(null, '', '#download')
		useAppStore.setState({queue: [], settings: defaultAppSettings('/tmp'), wizardStep: 'formats', wizardUrl: 'https://example.com/video', formatsLoading: false})
	})

	it('edits the profile in force over the wizard, which stays where it is', async () => {
		const user = setupUser()
		render(<StatusStrip />)

		await user.click(screen.getByTestId('console-status-profile'))
		await user.click(await screen.findByRole('button', {name: 'Edit active profile'}))

		expect(await screen.findByTestId('profiles-editor-dialog')).toBeInTheDocument()
		expect(useAppStore.getState().wizardStep).toBe('formats')
		expect(window.location.hash).toBe('#download')
	})

	it('starts a new profile in the same place', async () => {
		const user = setupUser()
		render(<StatusStrip />)

		await user.click(screen.getByTestId('console-status-profile'))
		await user.click(await screen.findByRole('button', {name: 'New profile'}))

		expect(await screen.findByTestId('profiles-editor-dialog')).toBeInTheDocument()
		expect(useAppStore.getState().wizardStep).toBe('formats')
	})

	it('opens the Profiles screen from inside the wizard', async () => {
		const user = setupUser()
		render(<StatusStrip />)

		await user.click(screen.getByTestId('console-status-profile'))
		await user.click(await screen.findByRole('button', {name: 'Manage profiles'}))

		await waitFor(() => expect(useAppStore.getState().wizardStep).toBe('url'))
		expect(window.location.hash).toBe('#profiles')
	})
})
