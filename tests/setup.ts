import '@testing-library/jest-dom/vitest'
import {configure} from '@testing-library/dom'
import {vi} from 'vite-plus/test'
import {initI18n} from '@shared/i18n/index.js'

await initI18n('en')

// findBy*/waitFor give up after 1s by default. A lazy chunk (the profile editor)
// loads in milliseconds locally but took longer than that on a loaded Windows
// runner, failing a test whose UI was correct. The wait still ends the moment
// the element appears, so a passing test is not slowed down.
configure({asyncUtilTimeout: 5_000})

if (typeof window !== 'undefined') {
	window.appVersion = '0.0.0-test'
	window.runtimeInfo = {arch: 'x64', osVersion: '0.0.0-test', installChannel: 'direct', systemLanguage: 'en'}
}

// jsdom doesn't implement matchMedia — stub it globally for all tests that need it
if (typeof window !== 'undefined' && !window.matchMedia) {
	Object.defineProperty(window, 'matchMedia', {writable: true, value: vi.fn().mockImplementation((query: string) => ({matches: false, media: query, onchange: null, addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn()}))})
}

// Node ≥23 exposes `globalThis.localStorage` whose getter returns `undefined`
// unless `--localstorage-file` is set. Vitest's jsdom environment setup skips
// copying jsdom's storage getter for keys already present on the Node global,
// so `window.localStorage` is undefined in every renderer test file. Restore
// it with the real jsdom window's Storage (vitest keeps the live JSDOM at
// `globalThis.jsdom`).
if (typeof window !== 'undefined' && !window.localStorage) {
	interface JsdomGlobal {
		jsdom?: {window: Window}
	}
	const jsdomWindow = (globalThis as JsdomGlobal).jsdom?.window
	if (jsdomWindow) {
		Object.defineProperty(window, 'localStorage', {configurable: true, get: () => jsdomWindow.localStorage})
	}
}

// Block unmocked external network calls in tests while allowing localhost
// fixture servers (M-310). Tests that need external responses should stub
// globalThis.fetch explicitly.
const originalFetch = globalThis.fetch
if (typeof originalFetch === 'function') {
	globalThis.fetch = (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
		const rawUrl = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url
		const isLocal = /^https?:\/\/(?:127\.0\.0\.1|localhost|\[::1\])(?::\d+)?(?:\/|$)/i.test(rawUrl)
		if (!isLocal) {
			return Promise.reject(new Error(`External network call blocked in tests: ${rawUrl}`))
		}
		return originalFetch(input, init)
	}
}
