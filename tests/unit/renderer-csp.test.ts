import {readFileSync, statSync} from 'node:fs'
import {join} from 'node:path'
import {describe, expect, it, vi} from 'vite-plus/test'
import {restrictMainWindowPermissions} from '@main/mainWindowPermissions.js'
import {devServerCspPlugin} from '../../src/renderer/devServerCsp.js'

const root = process.cwd()
const SOURCE_PAGE = join(root, 'src/renderer/index.html')
const BUILT_PAGE = join(root, 'out/renderer/index.html')

function policyOf(html: string): Map<string, string[]> {
	const content = /<meta http-equiv="Content-Security-Policy" content="([^"]*)"/.exec(html)?.[1]
	if (content === undefined) throw new Error('the page has no Content-Security-Policy')
	return new Map(
		content.split(';').flatMap(directive => {
			const [name, ...sources] = directive.trim().split(/\s+/)
			return name ? [[name, sources] as [string, string[]]] : []
		})
	)
}

// The whole policy, so a source added anywhere has to be added here too.
const SHIPPED_POLICY = {
	'default-src': ["'self'"],
	'script-src': ["'self'"],
	'style-src': ["'self'", "'unsafe-inline'"],
	'font-src': ["'self'", 'data:'],
	'img-src': ["'self'", 'data:', 'https:'],
	'connect-src': ["'self'"],
	'frame-src': ["'none'"],
	'object-src': ["'none'"],
	'base-uri': ["'none'"],
	'form-action': ["'none'"]
}

describe('main window content security policy', () => {
	// The build does not touch the policy, so the source page is what ships.
	it('allows only what the app uses in the page that ships', () => {
		expect(Object.fromEntries(policyOf(readFileSync(SOURCE_PAGE, 'utf8')))).toEqual(SHIPPED_POLICY)
	})

	// An old build says nothing about this source.
	const builtAt = statSync(BUILT_PAGE, {throwIfNoEntry: false})?.mtimeMs ?? 0
	it.skipIf(builtAt < statSync(SOURCE_PAGE).mtimeMs)('allows the same in the built page', () => {
		expect(Object.fromEntries(policyOf(readFileSync(BUILT_PAGE, 'utf8')))).toEqual(SHIPPED_POLICY)
	})

	it('adds the local connections of the dev server while serving only', () => {
		const plugin = devServerCspPlugin()
		const served = policyOf(plugin.transformIndexHtml(readFileSync(SOURCE_PAGE, 'utf8')))

		expect(plugin.apply).toBe('serve')
		expect(Object.fromEntries(served)).toEqual({...SHIPPED_POLICY, 'connect-src': ["'self'", 'ws://127.0.0.1:*', 'ws://localhost:*', 'http://127.0.0.1:*', 'http://localhost:*']})
	})

	// Without its rule hot reload fails silently, so a reworded policy must fail here.
	it('refuses a page whose policy it does not know', () => {
		expect(() => devServerCspPlugin().transformIndexHtml('<html></html>')).toThrow(/connect-src/)
	})
})

describe('main window permissions', () => {
	type RequestHandler = (webContents: null, permission: string, callback: (granted: boolean) => void) => void

	function handlers() {
		const session = {setPermissionRequestHandler: vi.fn(), setPermissionCheckHandler: vi.fn()}
		restrictMainWindowPermissions(session)
		const request = session.setPermissionRequestHandler.mock.calls[0]?.[0] as RequestHandler
		const check = session.setPermissionCheckHandler.mock.calls[0]?.[0] as (...args: unknown[]) => boolean
		const granted = (permission: string): unknown => {
			const callback = vi.fn()
			request(null, permission, callback)
			expect(callback).toHaveBeenCalledTimes(1)
			return callback.mock.calls[0]?.[0]
		}
		return {granted, check}
	}

	it.each(['media', 'geolocation', 'notifications', 'midi', 'display-capture', 'fullscreen', 'openExternal', 'fileSystem', 'unknown', 'a-permission-chromium-adds-later'])('refuses %s', permission => {
		expect(handlers().granted(permission)).toBe(false)
	})

	// Paste in the URL field, and Copy in the queue, share and update views.
	it.each(['clipboard-read', 'clipboard-sanitized-write'])("grants %s, which the app's own Paste and Copy buttons need", permission => {
		expect(handlers().granted(permission)).toBe(true)
	})

	it('refuses every permission check', () => {
		const {check} = handlers()
		for (const permission of ['media', 'geolocation', 'clipboard-read', 'usb']) expect(check(null, permission, 'file:///', {})).toBe(false)
	})
})
