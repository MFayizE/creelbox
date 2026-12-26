import {setTimeout as delay} from 'node:timers/promises'
import {app, BrowserWindow, session} from 'electron'
import log from 'electron-log/main.js'
import type {TokenProvider} from '@main/token/TokenProvider.js'
import {blandUserAgent} from '@main/utils/blandUserAgent.js'
import {electronDefaultUserAgent} from '@main/utils/rendererUserAgent.js'
import {hiddenTokenWindowWebPreferences} from '@main/windowWebPreferences.js'
import {parseProxySetting, proxyForLog, type ProxySetting} from '@main/utils/proxyUrl.js'

const logger = log.scope('token')

const YOUTUBE_URL = 'https://www.youtube.com?themeRefresh=1'
const PARTITION = 'persist:youtube-hidden'

// Identity of a proxy setting for change detection. The normalized URL keeps
// credentials, so a changed password counts as a change.
function proxyKey(proxy: ProxySetting): string {
	return proxy.kind === 'proxy' ? proxy.url : proxy.kind
}

const FAIL_CLOSED_PROXY_RULES = 'http=127.0.0.1:0;https=127.0.0.1:0'
const ALLOWED_POT_ORIGIN_RE = /^https:\/\/(?:[^/]+\.)?(?:youtube\.com|google\.com|googlevideo\.com|ytimg\.com)(?:\/|$)/i

function isAllowedPotUrl(rawUrl: string): boolean {
	return ALLOWED_POT_ORIGIN_RE.test(rawUrl)
}

export class HiddenWindowTokenProvider implements TokenProvider {
	private hiddenWindow: BrowserWindow | null = null
	private permissionsLocked = false

	private ready = false

	// Outstanding leases on the hidden window. The startup warm-up and an
	// on-demand mint run concurrently by design, and destroying the window while
	// the other is mid-`executeJavaScript` throws on a destroyed webContents.
	private leases = 0

	// In-flight readiness. Two callers arriving before the page is up used to each
	// call loadURL on the same window and each attach their own one-shot
	// did-finish-load/did-fail-load listeners — the second navigation cancelling
	// the first, which then rejects or hangs. One load, both awaiters.
	private readying: Promise<void> | null = null

	// The proxy last written to the partition. The session outlives any one
	// window, so this is tracked here rather than per window.
	private proxy: ProxySetting = {kind: 'none'}
	private appliedProxyKey: string | null = null

	// The page load is what reaches YouTube, so it must follow the user's proxy
	// setting just as yt-dlp does. Read on every readiness check: the setting can
	// change while the app runs.
	constructor(private readonly readProxySetting: () => string | undefined = () => undefined) {}

	private getWindow(): BrowserWindow {
		if (this.hiddenWindow && !this.hiddenWindow.isDestroyed()) {
			return this.hiddenWindow
		}

		const partition = session.fromPartition(PARTITION)
		if (!this.permissionsLocked) {
			partition.setPermissionRequestHandler?.((_webContents, _permission, callback) => callback(false))
			partition.setPermissionCheckHandler?.(() => false)
			partition.on?.('will-download', (_event, item) => item.cancel())
			this.permissionsLocked = true
		}

		this.hiddenWindow = new BrowserWindow({show: false, width: 1280, height: 720, webPreferences: hiddenTokenWindowWebPreferences(partition)})
		// Set on the webContents, not per load, so the document, its
		// subresource requests and navigator.userAgent all agree.
		this.hiddenWindow.webContents.setUserAgent(blandUserAgent(electronDefaultUserAgent(), app.getName()))
		this.hiddenWindow.webContents.setWindowOpenHandler?.(() => ({action: 'deny'}))
		const blockUnexpectedNavigation = (event: Electron.Event, targetUrl: string): void => {
			if (!isAllowedPotUrl(targetUrl)) event.preventDefault()
		}
		this.hiddenWindow.webContents.on('will-navigate', blockUnexpectedNavigation)
		this.hiddenWindow.webContents.on('will-frame-navigate', details => {
			if (!isAllowedPotUrl(details.url) && !details.url.startsWith('about:')) details.preventDefault()
		})
		this.hiddenWindow.webContents.on('will-redirect', blockUnexpectedNavigation)

		// Chromium's proxy rules cannot carry credentials, so an authenticated proxy
		// challenges the page instead. Only proxy challenges are answered — a site
		// asking for a login is not ours to satisfy.
		this.hiddenWindow.webContents.on('login', (event, _details, authInfo, callback) => {
			if (!authInfo.isProxy || this.proxy.kind !== 'proxy' || !this.proxy.credentials) return
			if (authInfo.host && this.proxy.url) {
				try {
					if (new URL(this.proxy.url).hostname.toLowerCase() !== authInfo.host.toLowerCase()) return
				} catch {
					return
				}
			}
			event.preventDefault()
			callback(this.proxy.credentials.username, this.proxy.credentials.password)
		})

		this.hiddenWindow.setSkipTaskbar(true)
		this.hiddenWindow.on('closed', () => {
			this.hiddenWindow = null
			this.ready = false
		})

		return this.hiddenWindow
	}

	acquireWindow(): void {
		this.leases += 1
	}

	async ensureReady(): Promise<void> {
		if (this.ready && proxyKey(parseProxySetting(this.readProxySetting())) === this.appliedProxyKey) return
		if (this.readying) return this.readying
		// A page loaded through a proxy the user has since changed is not ready:
		// load it again through the current one.
		this.ready = false

		const readying = this.loadUntilReady()
		this.readying = readying
		// Only if it's still ours: destroyWindow() may have cleared it in favour
		// of a fresh run we must not evict once that run has replaced this one.
		// The .catch here is bookkeeping only — it silences this detached
		// derived promise's own rejection so it doesn't surface as unhandled;
		// the real error still propagates through `readying`, returned below.
		void readying
			.finally(() => {
				if (this.readying === readying) this.readying = null
			})
			.catch(() => undefined)
		return readying
	}

	private async loadUntilReady(): Promise<void> {
		const win = this.getWindow()
		await this.applyProxy()
		if (win.isDestroyed()) throw new Error('Hidden token window was destroyed before loading')
		const webContents = win.webContents

		await new Promise<void>((resolve, reject) => {
			let settled = false
			const cleanup = (): void => {
				if (win.isDestroyed() || webContents.isDestroyed?.()) return
				webContents.removeListener('did-finish-load', finish)
				webContents.removeListener('did-fail-load', onFail)
				webContents.removeListener?.('render-process-gone', onGone)
			}
			const finish = (): void => {
				if (settled) return
				settled = true
				cleanup()
				resolve()
			}
			const onFail = (_event: Electron.Event, code: number, description: string): void => {
				if (settled) return
				settled = true
				cleanup()
				// Logged here, not only by the caller: the failure is swallowed into a
				// no-token fallback further up, and this is where the cause is known.
				logger.warn('PoT scrape: YouTube failed to load', {code, description, proxy: proxyForLog(this.proxy)})
				reject(new Error(`YouTube failed to load: ${description} (${code})`))
			}
			const onGone = (_event: Electron.Event, details: Electron.RenderProcessGoneDetails): void => {
				if (settled) return
				settled = true
				cleanup()
				logger.warn('PoT scrape: YouTube page crashed', {reason: details.reason})
				reject(new Error(`YouTube page crashed: ${details.reason}`))
			}
			webContents.once('did-finish-load', finish)
			webContents.once('did-fail-load', onFail)
			webContents.once?.('render-process-gone', onGone)
			Promise.resolve(win.loadURL(YOUTUBE_URL)).catch((err: unknown) => {
				if (settled) return
				settled = true
				cleanup()
				reject(err instanceof Error ? err : new Error(String(err)))
			})
		})

		const found = await this.pollForWebPoClient(win, 20_000)
		if (!found) {
			// YouTube renamed `bevasrs.wpc` (the obfuscated WebPoClient factory) —
			// this is the canary for "the scrape just broke." Logging it here means
			// we see it in the logs before users start filing bugs.
			logger.warn('PoT scrape: WebPoClient global not found after 20s', {pageUrl: YOUTUBE_URL})
			throw new Error('WebPoClient was not found on the loaded page')
		}

		this.ready = true
	}

	private async applyProxy(): Promise<void> {
		const proxy = parseProxySetting(this.readProxySetting())
		const key = proxyKey(proxy)
		if (key === this.appliedProxyKey) return

		const partition = session.fromPartition(PARTITION)
		if (proxy.kind === 'invalid') {
			logger.warn('PoT scrape: proxy setting is not a usable proxy URL — failing closed')
			await partition.setProxy({mode: 'fixed_servers', proxyRules: FAIL_CLOSED_PROXY_RULES})
			if (this.appliedProxyKey !== null) await partition.closeAllConnections()
			this.proxy = proxy
			this.appliedProxyKey = key
			throw new Error('PoT proxy setting is not a usable proxy URL')
		}
		await partition.setProxy(proxy.kind === 'proxy' ? {proxyRules: proxy.chromiumRules} : {mode: 'system'})
		// Pooled connections were opened through the previous route and would
		// otherwise keep serving the reload.
		if (this.appliedProxyKey !== null) await partition.closeAllConnections()
		this.proxy = proxy
		this.appliedProxyKey = key
	}

	async getVisitorData(): Promise<string> {
		// Resolve the window *after* readiness, not before: ensureReady awaits, and
		// a window captured beforehand can be a different (or destroyed) one by the
		// time the script runs.
		await this.ensureReady()
		const win = this.getWindow()
		// The same lookup yt-dlp uses: VISITOR_DATA, then the InnerTube client
		// context. Some networks serve a page without VISITOR_DATA (it carries
		// EOM_VISITOR_DATA instead), where only the client context has the value.
		const result: unknown = await win.webContents.executeJavaScript(`(function(){try{
      const read = key => window.ytcfg?.get?.(key) ?? window.ytcfg?.data_?.[key];
      for (const value of [read('VISITOR_DATA'), read('INNERTUBE_CONTEXT')?.client?.visitorData]) {
        if (typeof value === 'string' && value) return value;
      }
      return '';
    }catch(e){return '';}})()`)
		return typeof result === 'string' ? result : ''
	}

	async mintToken(contentBinding: string): Promise<string> {
		await this.ensureReady()
		const win = this.getWindow()

		const backoffMs = 1_000
		const maxTries = 10

		interface WpcResult {
			token?: string
			backoff?: boolean
			error?: string
		}
		const isWpcResult = (v: unknown): v is WpcResult => typeof v === 'object' && v !== null

		for (let attempt = 0; attempt < maxTries; attempt += 1) {
			// react-doctor-disable-next-line react-doctor/async-await-in-loop -- token minting retries are sequential backoff attempts
			const raw: unknown = await win.webContents.executeJavaScript(`
        (async function() {
          try {
            const keys = new Set([...Object.keys(window.top), ...Object.getOwnPropertyNames(window.top)]);
            let factory = null;
            for (const key of keys) {
              try {
                const candidate = window.top[key];
                if (candidate && typeof candidate === 'object' && candidate.bevasrs && typeof candidate.bevasrs.wpc === 'function') {
                  factory = candidate.bevasrs.wpc;
                  break;
                }
              } catch {
                // Keep scanning.
              }
            }

            if (!factory) return { error: 'WebPoClient global not found' };
            const client = await factory();
            const token = await client.mws({ c: ${JSON.stringify(contentBinding)}, mc: false, me: false });
            if (token === undefined || token === null) return { error: 'mws() returned null' };
            return { token: String(token) };
          } catch (error) {
            if (String(error).includes('SDF:notready')) return { backoff: true };
            return { error: error instanceof Error ? error.message : String(error) };
          }
        })()
      `)
			const result: WpcResult = isWpcResult(raw) ? raw : {}

			if (typeof result.token === 'string' && result.token) return result.token
			if (result.backoff) {
				await delay(backoffMs)
				continue
			}

			const errorMessage = result.error ?? 'unknown error'
			logger.warn('PoT scrape: mintToken returned error', {error: errorMessage, attempt})
			throw new Error(`Token minting failed: ${errorMessage}`)
		}

		logger.warn('PoT scrape: mintToken timed out (SDF:notready loop)', {maxTries})
		throw new Error('Timed out waiting for WebPoClient readiness')
	}

	releaseWindow(): void {
		this.leases = Math.max(0, this.leases - 1)
		// Someone else is still driving the page — theirs to tear down, not ours.
		if (this.leases > 0) return
		this.destroyWindow()
	}

	// Unconditional teardown for app shutdown, where outstanding leases no longer
	// matter and leaving a hidden BrowserWindow alive would keep the process up.
	dispose(): void {
		this.leases = 0
		this.destroyWindow()
	}

	private destroyWindow(): void {
		if (this.hiddenWindow && !this.hiddenWindow.isDestroyed()) {
			this.hiddenWindow.destroy()
		}
		this.hiddenWindow = null
		this.ready = false
		this.readying = null
	}

	private async pollForWebPoClient(win: BrowserWindow, timeoutMs: number): Promise<boolean> {
		const script = `(function(){
      try {
        const keys = new Set([...Object.keys(window.top), ...Object.getOwnPropertyNames(window.top)]);
        for (const key of keys) {
          try {
            const candidate = window.top[key];
            if (candidate && typeof candidate === 'object' && candidate.bevasrs && typeof candidate.bevasrs.wpc === 'function') {
              return true;
            }
          } catch {
            // Keep scanning.
          }
        }
      } catch {
        // Ignore and retry.
      }
      return false;
    })()`

		const deadline = Date.now() + timeoutMs
		while (Date.now() < deadline) {
			// react-doctor-disable-next-line react-doctor/async-await-in-loop -- browser readiness polling is intentionally sequential
			const found = (await win.webContents.executeJavaScript(script)) as boolean
			if (found) return true
			await delay(500)
		}

		return false
	}
}
