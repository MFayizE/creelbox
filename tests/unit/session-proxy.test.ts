// @vitest-environment node
import {describe, expect, it, vi} from 'vite-plus/test'
import {createSessionProxyController} from '@main/services/sessionProxy.js'

function createFakeSession() {
	let beforeRequestHandler: ((details: {url: string}, callback: (response: {cancel: boolean}) => void) => void) | null = null
	return {
		setProxy: vi.fn(async () => undefined),
		closeAllConnections: vi.fn(async () => undefined),
		webRequest: {
			onBeforeRequest: vi.fn((_filter: unknown, handler: (details: {url: string}, callback: (response: {cancel: boolean}) => void) => void) => {
				beforeRequestHandler = handler
			})
		},
		triggerBeforeRequest(url: string): boolean {
			let cancelled = false
			beforeRequestHandler?.({url}, result => {
				cancelled = result.cancel
			})
			return cancelled
		}
	}
}

describe('createSessionProxyController (M-038)', () => {
	it('applies valid proxy rules and closes pooled connections when proxy changes or clears', async () => {
		let proxyUrl: string | undefined = 'http://user:pass@proxy.example:8080'
		const ses = createFakeSession()
		const controller = createSessionProxyController(ses as never, () => proxyUrl)

		await controller.sync()
		expect(ses.setProxy).toHaveBeenCalledWith({proxyRules: 'http://proxy.example:8080'})
		expect(ses.closeAllConnections).not.toHaveBeenCalled()

		proxyUrl = undefined
		await controller.sync()
		expect(ses.setProxy).toHaveBeenLastCalledWith({mode: 'system'})
		expect(ses.closeAllConnections).toHaveBeenCalledTimes(1)
	})

	it('fails closed on invalid proxy settings and cancels external requests while allowing loopback', async () => {
		let proxyUrl: string | undefined = 'not-a-valid://proxy::bad'
		const ses = createFakeSession()
		const controller = createSessionProxyController(ses as never, () => proxyUrl)

		await expect(controller.sync()).rejects.toThrow(/proxy/i)
		expect(ses.setProxy).not.toHaveBeenCalled()
		expect(ses.triggerBeforeRequest('https://i.ytimg.com/vi/abc/hqdefault.jpg')).toBe(true)
		expect(ses.triggerBeforeRequest('http://127.0.0.1:5173/index.html')).toBe(false)
		expect(ses.triggerBeforeRequest('http://localhost:5173/index.html')).toBe(false)

		proxyUrl = undefined
		await controller.sync()
		expect(ses.triggerBeforeRequest('https://i.ytimg.com/vi/abc/hqdefault.jpg')).toBe(false)
	})
})
