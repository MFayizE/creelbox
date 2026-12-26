import {describe, expect, it} from 'vite-plus/test'
import {readDevSwitches} from '@main/devSwitches.js'

describe('readDevSwitches (M-210)', () => {
	it('ignores MOCK_BACKEND, ELECTRON_RENDERER_URL, and CREELBOX_SMOKE_URL in packaged builds', () => {
		const switches = readDevSwitches({MOCK_BACKEND: '1', ELECTRON_RENDERER_URL: 'https://evil.example', CREELBOX_SMOKE_URL: 'https://evil.example'}, true)
		expect(switches).toEqual({isMockBackend: false, rendererUrl: undefined, smokeUrl: undefined})
	})

	it('honors developer switches when unpackaged', () => {
		const switches = readDevSwitches({MOCK_BACKEND: '1', ELECTRON_RENDERER_URL: 'http://127.0.0.1:5173', CREELBOX_SMOKE_URL: 'https://example.com'}, false)
		expect(switches).toEqual({isMockBackend: true, rendererUrl: 'http://127.0.0.1:5173', smokeUrl: 'https://example.com'})
	})
})
