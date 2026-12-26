// Lightweight setup for Node and i18n-complete Vitest projects (M-309).
// Avoids loading DOM assertion helpers or browser globals needed only by jsdom.
import {initI18n} from '@shared/i18n/index.js'

await initI18n('en')

// Block unmocked external network calls in tests while allowing localhost
// fixture servers (M-310).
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
