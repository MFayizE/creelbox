// @vitest-environment node
import {mkdir, mkdtemp, rm, writeFile} from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import {describe, expect, it, vi} from 'vite-plus/test'

vi.mock('electron', () => ({app: {getPath: vi.fn().mockReturnValue('/tmp')}, ipcMain: {handle: vi.fn(), removeHandler: vi.fn(), on: vi.fn()}}))

import {cleanupTempDirByPath, isContainedTempDir} from '@main/services/download/cleanup.js'
import {isTrustedIpcSender, setTrustedIpcSender} from '@main/ipc/utils.js'
import {redactDiagnosticLog} from '@main/services/diagnosticRedaction.js'
import {parseBulkUrls} from '@shared/bulkUrls.js'
import {queueItemSchema} from '@shared/queueItemSchema.js'
import {makeItem} from '../shared/fixtures.js'

describe('Security hardening — Stage 1a', () => {
	it('enforces http(s) URLs in queueItemSchema', () => {
		const base = makeItem({id: 'row-1', status: 'pending'})
		expect(queueItemSchema.safeParse(base).success).toBe(true)
		expect(queueItemSchema.safeParse({...base, url: '--exec=calc'}).success).toBe(false)
		expect(queueItemSchema.safeParse({...base, url: 'file:///etc/passwd'}).success).toBe(false)
		expect(queueItemSchema.safeParse({...base, url: 'javascript:alert(1)'}).success).toBe(false)
	})

	it('allows cleanupTempDirByPath only inside <outputDir>/.creelbox-temp', async () => {
		const root = await mkdtemp(path.join(os.tmpdir(), 'creelbox-cleanup-sec-'))
		try {
			const victim = path.join(root, 'important-folder')
			const marker = path.join(victim, 'keep.txt')
			await mkdir(victim, {recursive: true})
			await writeFile(marker, 'important')

			expect(isContainedTempDir(victim, root)).toBe(false)
			expect(isContainedTempDir(path.join(root, '.creelbox-temp', 'job-1'), root)).toBe(true)
			expect(isContainedTempDir(path.join(root, '.creelbox-temp', '..', 'important-folder'), root)).toBe(false)

			await cleanupTempDirByPath(victim, root)
			const fs = await import('node:fs/promises')
			await expect(fs.access(marker)).resolves.toBeUndefined()
		} finally {
			await rm(root, {recursive: true, force: true})
		}
	})

	it('rejects null events, foreign WebContents with app URLs, subframes, and external origins', () => {
		const mainFrame = {url: 'file:///app/index.html'}
		const mainWebContents = {mainFrame} as unknown as Electron.WebContents
		const foreignMainFrame = {url: 'file:///app/index.html'}
		const foreignWebContents = {mainFrame: foreignMainFrame} as unknown as Electron.WebContents
		const devMainFrame = {url: 'http://127.0.0.1:5173/#settings'}
		const devWebContents = {mainFrame: devMainFrame} as unknown as Electron.WebContents
		const webFrame = {url: 'https://evil.example/'}
		const webContents = {mainFrame: webFrame} as unknown as Electron.WebContents

		try {
			// Without a registered sender, everything fails closed.
			setTrustedIpcSender(null)
			expect(isTrustedIpcSender(null)).toBe(false)
			expect(isTrustedIpcSender({sender: mainWebContents, senderFrame: mainFrame})).toBe(false)

			setTrustedIpcSender(mainWebContents)
			expect(isTrustedIpcSender(null)).toBe(false)
			expect(isTrustedIpcSender({sender: mainWebContents, senderFrame: mainFrame})).toBe(true)
			expect(isTrustedIpcSender({sender: foreignWebContents, senderFrame: foreignMainFrame})).toBe(false)
			expect(isTrustedIpcSender({sender: mainWebContents, senderFrame: {url: 'file:///app/subframe.html'}})).toBe(false)
			expect(isTrustedIpcSender({sender: mainWebContents, senderFrame: null})).toBe(false)

			setTrustedIpcSender(devWebContents)
			expect(isTrustedIpcSender({sender: devWebContents, senderFrame: devMainFrame})).toBe(true)

			setTrustedIpcSender(webContents)
			expect(isTrustedIpcSender({sender: webContents, senderFrame: webFrame})).toBe(false)
		} finally {
			setTrustedIpcSender(null)
		}
	})

	it('redacts JSON-escaped Windows user paths, POSIX paths without stripping quotes, and proxy userinfo', () => {
		const raw = JSON.stringify({win: 'C:\\Users\\alice\\Downloads\\video.mp4', mac: '/Users/alice/Downloads', linux: '/home/alice/.config', proxy: 'https://bob:s3cr3t@proxy.local:8443/path?token=xyz123'})
		const cleaned = redactDiagnosticLog(raw)
		expect(cleaned).not.toContain('alice')
		expect(cleaned).not.toContain('bob')
		expect(cleaned).not.toContain('s3cr3t')
		expect(cleaned).not.toContain('xyz123')
		expect(() => JSON.parse(cleaned)).not.toThrow()
	})

	it('bounds oversized inputs cleanly in parseBulkUrls', () => {
		const massiveTrailing = `https://example.com/watch?v=1${']'.repeat(100_000)}!`
		const res = parseBulkUrls(massiveTrailing)
		expect(res.accepted).toHaveLength(1)
		expect(res.accepted[0]?.url).toBe('https://example.com/watch?v=1')
	})
})
