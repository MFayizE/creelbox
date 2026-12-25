// @vitest-environment node
import {describe, expect, it, vi} from 'vite-plus/test'
import {reportStartupFailure} from '@main/startupFailure.js'

describe('reportStartupFailure (M-059)', () => {
	it('logs the error, shows an error box naming the log path, and exits with code 1', () => {
		const logError = vi.fn()
		const showErrorBox = vi.fn()
		const exit = vi.fn()

		reportStartupFailure(new Error('SettingsStore failed to initialize'), {logPath: '/Users/alice/Library/Logs/Creelbox/main.log', logError, showErrorBox, exit})

		expect(logError).toHaveBeenCalledTimes(1)
		expect(showErrorBox).toHaveBeenCalledTimes(1)
		const [title, message] = showErrorBox.mock.calls[0] ?? []
		expect(title).toMatch(/Creelbox/i)
		expect(message).toContain('main.log')
		expect(exit).toHaveBeenCalledWith(1)
	})
})
