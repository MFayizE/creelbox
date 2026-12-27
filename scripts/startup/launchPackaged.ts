import {spawn, type ChildProcess} from 'node:child_process'
import {chromium, type Browser, type Page} from '@playwright/test'

const CDP_READY_TIMEOUT_MS = 60_000
const DEVTOOLS_WS_RE = /DevTools listening on (ws:\/\/[^\s]+)/

// Packaged builds disable the enableNodeCliInspectArguments fuse (M-211), so
// Playwright's _electron.launch() (which hardcodes --inspect=0 and waits for the
// Node inspector socket) times out. Launch over Chromium CDP instead so the
// packaged security fuse stays off. Releases before 1.0.1 accept this too.
export async function launchPackagedOverCdp(executablePath: string, env: NodeJS.ProcessEnv): Promise<{browser: Browser; page: Page; close: () => Promise<void>}> {
	const args = ['--remote-debugging-port=0']
	if (process.platform === 'linux') args.unshift('--no-sandbox')
	const child: ChildProcess = spawn(executablePath, args, {env, stdio: ['ignore', 'pipe', 'pipe']})
	const outputTail: string[] = []
	const record = (chunk: Buffer): void => {
		for (const line of chunk.toString('utf8').split(/\r?\n/)) {
			if (!line) continue
			outputTail.push(line)
			if (outputTail.length > 40) outputTail.shift()
		}
	}

	const wsUrl = await new Promise<string>((resolve, reject) => {
		const timer = setTimeout(() => {
			child.kill('SIGKILL')
			reject(new Error(`Timed out after ${CDP_READY_TIMEOUT_MS}ms waiting for DevTools endpoint.\n${outputTail.join('\n')}`))
		}, CDP_READY_TIMEOUT_MS)
		const onData = (chunk: Buffer): void => {
			record(chunk)
			const match = DEVTOOLS_WS_RE.exec(chunk.toString('utf8'))
			if (match) {
				clearTimeout(timer)
				child.stderr?.off('data', onData)
				resolve(match[1])
			}
		}
		child.stdout?.on('data', record)
		child.stderr?.on('data', onData)
		child.once('error', err => {
			clearTimeout(timer)
			reject(err)
		})
		child.once('exit', (code, signal) => {
			clearTimeout(timer)
			reject(new Error(`Packaged app exited before DevTools was ready (code=${String(code)}, signal=${String(signal)}).\n${outputTail.join('\n')}`))
		})
	})

	const browser = await chromium.connectOverCDP(wsUrl)
	const deadline = Date.now() + CDP_READY_TIMEOUT_MS
	let page: Page | undefined
	while (!page && Date.now() < deadline) {
		page = browser.contexts().flatMap(ctx => ctx.pages())[0]
		if (!page) await new Promise(r => setTimeout(r, 100))
	}
	if (!page) {
		await browser.close().catch(() => undefined)
		child.kill('SIGKILL')
		throw new Error(`No page appeared after connecting to ${wsUrl}`)
	}

	const close = async (): Promise<void> => {
		await browser.close().catch(() => undefined)
		if (child.exitCode === null && !child.killed) {
			const exited = new Promise<void>(resolve => {
				const timer = setTimeout(() => {
					child.kill('SIGKILL')
					resolve()
				}, 10_000)
				child.once('exit', () => {
					clearTimeout(timer)
					resolve()
				})
			})
			child.kill('SIGTERM')
			await exited
		}
	}

	return {browser, page, close}
}
