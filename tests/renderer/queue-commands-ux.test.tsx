// @vitest-environment jsdom
import {cleanup, fireEvent, render, screen, waitFor} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {QueueManagerTab} from '@renderer/components/queue/QueueManagerTab.js'
import {StepError} from '@renderer/components/wizard/StepError.js'
import {setNotificationSink, type NotificationActions, type NotificationLevel} from '@renderer/lib/notify.js'
import {useAppStore} from '@renderer/store/useAppStore.js'
import {defaultAppSettings} from '@shared/constants.js'
import {fail, ok} from '@shared/result.js'
import {makeItem} from '../shared/fixtures.js'
import {buildMockAppApi} from '../shared/mockAppApi.js'

const notifications: Array<{level: NotificationLevel; message: string; id: string; actions?: NotificationActions}> = []

beforeEach(() => {
	notifications.length = 0
	setNotificationSink((level, message, id, actions) => {
		notifications.push({level, message, id, actions})
	})
	window.appApi = buildMockAppApi({settings: defaultAppSettings('/downloads')})
	useAppStore.setState({queue: [], settings: defaultAppSettings('/downloads'), schedulerPaused: false})
})

afterEach(() => {
	cleanup()
	setNotificationSink(null)
})

describe('Queue commands UX & M-026 / M-184 / M-358', () => {
	it('opens confirmation AlertDialog before Cancel all when active/waiting rows exist', async () => {
		const api = buildMockAppApi({settings: defaultAppSettings('/downloads')})
		window.appApi = api
		useAppStore.setState({queue: [makeItem({id: 'r1', status: 'running'}), makeItem({id: 'p1', status: 'pending'})]})

		render(<QueueManagerTab />)
		fireEvent.click(screen.getByTestId('queue-queue-menu'))
		fireEvent.click(await screen.findByTestId('queue-cancel-all'))

		const dialog = await screen.findByRole('alertdialog')
		expect(dialog.textContent).toContain('2')
		expect(api.queue.cmd.cancel).not.toHaveBeenCalled()

		fireEvent.click(screen.getByTestId('queue-cancel-all-confirm'))
		await waitFor(() => expect(api.queue.cmd.cancel).toHaveBeenCalledWith({itemId: null}))
	})

	it('shows an Undo toast on Remove and Clear completed that calls undoRemove', async () => {
		const api = buildMockAppApi({settings: defaultAppSettings('/downloads')})
		api.queue.cmd.remove = vi.fn().mockResolvedValue(ok({undoId: 'undo-rm-1', count: 1}))
		api.queue.cmd.clearCompleted = vi.fn().mockResolvedValue(ok({undoId: 'undo-clr-1', count: 2}))
		api.queue.cmd.undoRemove = vi.fn().mockResolvedValue(ok({restored: 1}))
		window.appApi = api

		await useAppStore.getState().removeQueueItem('x1')
		const rmToast = notifications.at(-1)
		expect(rmToast?.id).toBe('queue-removed-undo')
		rmToast?.actions?.[0].onClick()
		await waitFor(() => expect(api.queue.cmd.undoRemove).toHaveBeenCalledWith({undoId: 'undo-rm-1'}))

		await useAppStore.getState().clearCompleted()
		const clrToast = notifications.at(-1)
		clrToast?.actions?.[0].onClick()
		await waitFor(() => expect(api.queue.cmd.undoRemove).toHaveBeenCalledWith({undoId: 'undo-clr-1'}))
	})

	it('shows a generic non-leaky toast when a queue command is refused (M-026)', async () => {
		const api = buildMockAppApi({settings: defaultAppSettings('/downloads')})
		const secret = 'Failed for https://secret.example/watch?token=abc at C:\\Users\\me\\file'
		api.queue.cmd.pause = vi.fn().mockResolvedValue(fail({code: 'validation', message: secret}))
		window.appApi = api

		await useAppStore.getState().pauseItemDownload('bad-1')
		const toast = notifications.at(-1)
		expect(toast?.level).toBe('error')
		expect(toast?.message).not.toContain('secret.example')
		expect(toast?.message).not.toContain('token=abc')
		expect(toast?.message).not.toContain('C:\\Users\\me')
	})

	it('StepError Retry returns to confirm after a failed submission (M-026)', async () => {
		useAppStore.setState({wizardStep: 'error', wizardErrorOrigin: null, wizardError: {kind: 'other', code: 'unknown', message: 'Queue failed'}})
		render(<StepError />)
		fireEvent.click(screen.getByTestId('btn-retry'))
		await waitFor(() => expect(useAppStore.getState().wizardStep).toBe('confirm'))
	})

	it('serializes concurrent profile mutations against latest settings (M-184 c)', async () => {
		const api = buildMockAppApi({settings: defaultAppSettings('/downloads')})
		const seenPins: string[][] = []
		api.settings.update = vi.fn(async patch => {
			await Promise.resolve()
			const current = useAppStore.getState().settings ?? defaultAppSettings('/downloads')
			const merged = {...current, profiles: patch.profiles ? {...current.profiles, ...patch.profiles} : current.profiles}
			if (patch.profiles?.pinned) seenPins.push([...patch.profiles.pinned])
			return ok(merged)
		})
		window.appApi = api

		const p1 = useAppStore.getState().setPinnedDownloadProfiles(['balanced'])
		const p2 = useAppStore.getState().setPinnedDownloadProfiles(['balanced', 'audio-only'])
		await Promise.all([p1, p2])
		expect(seenPins).toEqual([['balanced'], ['balanced', 'audio-only']])
		expect(useAppStore.getState().settings?.profiles.pinned).toEqual(['balanced', 'audio-only'])
	})
})
