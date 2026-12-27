import {render, screen} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {SetupNotice} from '@renderer/components/system/SetupNotice.js'
import {ConnectedWarmupSplash} from '@renderer/components/system/WarmupSplash.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import type {DependencyDiagnostic, DependencyId} from '@shared/types.js'
import {setupUser} from '../helpers/userEvent.js'

// A setup that failed used to be a dead end: its "Settings" button changed the
// page behind the start screen, and the start screen stayed in front of it.

const initial = useAppStore.getState()

function failed(id: DependencyId): DependencyDiagnostic {
	return {id, state: 'failed', source: {kind: 'managed', channel: 'default', provider: 'github', url: 'https://example.test'}, resolvedPath: null, failure: {kind: 'download_failed', message: 'download failed'}, attempts: []}
}

const DIAGNOSTICS: Record<DependencyId, DependencyDiagnostic> = {'yt-dlp': failed('yt-dlp'), ffmpeg: failed('ffmpeg'), ffprobe: failed('ffprobe')}

function renderFailedSetup(warmupDiagnostics: Record<DependencyId, DependencyDiagnostic> | null): {repairWarmup: ReturnType<typeof vi.fn>} {
	const repairWarmup = vi.fn().mockResolvedValue(undefined)
	useAppStore.setState({initialized: true, splashDismissed: false, warmupBlocking: ['yt-dlp'], warmupDiagnostics, repairWarmup})
	render(
		<>
			<SetupNotice />
			<ConnectedWarmupSplash />
		</>
	)
	return {repairWarmup}
}

describe('a failed setup and Settings', () => {
	beforeEach(() => {
		window.location.hash = ''
	})

	afterEach(() => {
		useAppStore.setState(initial, true)
		window.location.hash = ''
	})

	it.each([
		['with a diagnosis', DIAGNOSTICS],
		['without one', null]
	])('lets the user out to Settings %s', async (_name, diagnostics) => {
		renderFailedSetup(diagnostics)
		expect(screen.queryByTestId('setup-notice')).toBeNull()

		await setupUser().click(screen.getByRole('button', {name: 'Settings'}))

		expect(screen.queryByTestId('splash-overlay')).toBeNull()
		expect(window.location.hash).toBe('#settings')
		expect(screen.getByTestId('setup-notice')).toHaveTextContent('Setup needs your help')
	})

	it('leads back to the setup and tries again', async () => {
		const {repairWarmup} = renderFailedSetup(DIAGNOSTICS)
		await setupUser().click(screen.getByRole('button', {name: 'Settings'}))

		await setupUser().click(screen.getByRole('button', {name: 'Try again'}))

		expect(screen.getByTestId('repair-panel')).toBeInTheDocument()
		expect(screen.queryByTestId('setup-notice')).toBeNull()
		expect(repairWarmup).toHaveBeenCalledOnce()
	})

	it('says nothing once the tools work', () => {
		useAppStore.setState({initialized: true, splashDismissed: true, warmupBlocking: []})
		render(<SetupNotice />)

		expect(screen.queryByTestId('setup-notice')).toBeNull()
	})
})
