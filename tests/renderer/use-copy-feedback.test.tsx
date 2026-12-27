import {act, renderHook} from '@testing-library/react'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {useCopyFeedback} from '@renderer/components/shared/useCopyFeedback.js'
import {setNotificationSink} from '@renderer/lib/notify.js'

const writeText = vi.fn<(text: string) => Promise<void>>()

describe('useCopyFeedback', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		writeText.mockReset().mockResolvedValue(undefined)
		vi.stubGlobal('navigator', {clipboard: {writeText}})
	})
	afterEach(() => {
		vi.useRealTimers()
		vi.unstubAllGlobals()
		setNotificationSink(null)
	})

	it('says "copied" once the text is on the clipboard, until the delay passes', async () => {
		const {result} = renderHook(() => useCopyFeedback())
		expect(result.current.copied).toBe(false)

		await act(() => result.current.copy('one'))
		expect(writeText).toHaveBeenCalledExactlyOnceWith('one')
		expect(result.current.copied).toBe(true)

		act(() => {
			vi.runAllTimers()
		})
		expect(result.current.copied).toBe(false)
	})

	it('never says "copied" for a refused copy, and shows why', async () => {
		writeText.mockRejectedValue(new Error('not allowed'))
		const sink = vi.fn()
		setNotificationSink(sink)
		const {result} = renderHook(() => useCopyFeedback())
		await act(() => result.current.copy('one'))
		expect(result.current.copied).toBe(false)
		expect(sink).toHaveBeenCalledExactlyOnceWith('error', 'Could not copy that.', 'copied')
	})

	it('restarts the delay when another copy lands first', async () => {
		const {result} = renderHook(() => useCopyFeedback())
		await act(() => result.current.copy('one'))
		act(() => {
			vi.advanceTimersByTime(1000)
		})
		await act(() => result.current.copy('two'))
		act(() => {
			vi.advanceTimersByTime(1000)
		})
		expect(result.current.copied).toBe(true)
	})

	it('clears at once on reset and leaves no timer behind', async () => {
		const {result} = renderHook(() => useCopyFeedback())
		await act(() => result.current.copy('one'))
		act(() => result.current.reset())
		expect(result.current.copied).toBe(false)
		expect(vi.getTimerCount()).toBe(0)
	})

	it('ignores a copy that finishes after the view is gone', async () => {
		let finish = (): void => undefined
		writeText.mockReturnValue(new Promise<void>(resolve => (finish = resolve)))
		const {result, unmount} = renderHook(() => useCopyFeedback())
		const copying = result.current.copy('one')
		unmount()
		finish()
		await copying
		expect(vi.getTimerCount()).toBe(0)
	})
})
