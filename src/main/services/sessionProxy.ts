import type {Session, WebContents} from 'electron'
import log from 'electron-log/main.js'
import {parseProxySetting} from '@main/utils/proxyUrl.js'
import {answerProxyLogins} from './explore/exploreWebContents.js'
import {isPrivateHostname} from './privateHostname.js'

const logger = log.scope('proxy')

export interface SessionProxyController {
	/** Applies the current proxy setting to the session; rejects when invalid or setProxy fails. */
	sync(): Promise<void>
	/** Convenience alias that triggers sync without awaiting. */
	syncNow(): void
}

function isLoopbackHttpUrl(raw: string): boolean {
	try {
		const url = new URL(raw)
		if (url.protocol !== 'http:' && url.protocol !== 'https:') return false
		return isPrivateHostname(url.hostname) && (url.hostname === 'localhost' || url.hostname === '127.0.0.1' || url.hostname === '[::1]' || url.hostname.endsWith('.localhost'))
	} catch {
		return false
	}
}

/**
 * Keeps an Electron session's proxy route synchronized with the user's setting.
 * Fails closed when the setting is invalid by cancelling external HTTP(S)
 * requests (e.g. thumbnails) while allowing local loopback dev/UI assets.
 */
export function createSessionProxyController(ses: Pick<Session, 'setProxy' | 'closeAllConnections' | 'webRequest'>, readProxyUrl: () => string | undefined): SessionProxyController {
	let requestedKey: string | null = null
	let everApplied = false
	let ready: Promise<void> = Promise.resolve()
	let failClosed = false
	let guardInstalled = false

	const ensureGuard = (): void => {
		if (guardInstalled) return
		guardInstalled = true
		ses.webRequest.onBeforeRequest({urls: ['http://*/*', 'https://*/*']}, (details, callback) => {
			if (!failClosed || isLoopbackHttpUrl(details.url)) {
				callback({cancel: false})
				return
			}
			callback({cancel: true})
		})
	}

	const sync = (): Promise<void> => {
		ensureGuard()
		const proxy = parseProxySetting(readProxyUrl())
		const key = proxy.kind === 'proxy' ? proxy.chromiumRules : proxy.kind
		if (key === requestedKey) return ready
		requestedKey = key
		if (proxy.kind === 'invalid') {
			failClosed = true
			logger.warn('main session proxy setting is not a usable proxy URL; external requests are blocked until it is fixed')
			const refused = Promise.reject(new Error('Main session proxy setting is not a usable proxy URL'))
			refused.catch(() => undefined)
			ready = refused
			return ready
		}
		failClosed = false
		const previous = ready.catch(() => undefined)
		const applied = previous.then(async () => {
			await ses.setProxy(proxy.kind === 'proxy' ? {proxyRules: proxy.chromiumRules} : {mode: 'system'})
			if (everApplied) await ses.closeAllConnections()
			everApplied = true
		})
		ready = applied
		applied.catch(err => {
			logger.warn('main session proxy could not be applied', {error: err instanceof Error ? err.message : String(err)})
			if (requestedKey === key) requestedKey = null
		})
		return ready
	}

	return {
		sync,
		syncNow: () => {
			void sync().catch(() => undefined)
		}
	}
}

export function applyMainWindowProxy(ses: Pick<Session, 'setProxy' | 'closeAllConnections' | 'webRequest'>, webContents: WebContents, readProxyUrl: () => string | undefined): SessionProxyController {
	const controller = createSessionProxyController(ses, readProxyUrl)
	answerProxyLogins(webContents, readProxyUrl)
	controller.syncNow()
	return controller
}
