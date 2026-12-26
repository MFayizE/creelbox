import {readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

const androidRoot = path.resolve(import.meta.dirname, '..')
const indexHtml = readFileSync(path.join(androidRoot, 'index.html'), 'utf8')
const capConfig = readFileSync(path.join(androidRoot, 'capacitor.config.ts'), 'utf8')
const viteConfig = readFileSync(path.join(androidRoot, 'vite.config.ts'), 'utf8')

describe('IMP-044 Android security policy & WebView floor', () => {
	it('sets a CSP without unsafe-inline or unsafe-eval in script-src (M-076)', () => {
		const cspMatch = /http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i.exec(indexHtml)
		expect(cspMatch, 'index.html must declare Content-Security-Policy').not.toBeNull()
		const policy = cspMatch?.[1] ?? ''
		const scriptSrc = /script-src\s+([^;]+)/i.exec(policy)?.[1] ?? ''
		expect(scriptSrc).toContain("'self'")
		expect(scriptSrc).not.toContain('unsafe-inline')
		expect(scriptSrc).not.toContain('unsafe-eval')
	})

	it('disables unused CapacitorHttp and CapacitorCookies plugins (M-076)', () => {
		expect(capConfig).toMatch(/CapacitorHttp\s*:\s*\{\s*enabled\s*:\s*false\s*\}/)
		expect(capConfig).toMatch(/CapacitorCookies\s*:\s*\{\s*enabled\s*:\s*false\s*\}/)
	})

	it('targets chrome120 in Vite build config per OD-026 default (a) (M-085)', () => {
		expect(viteConfig).toMatch(/target\s*:\s*['"]chrome120['"]/)
	})
})
