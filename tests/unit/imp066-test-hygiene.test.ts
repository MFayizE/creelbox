import {existsSync, readFileSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs/promises'
import {describe, expect, it, vi} from 'vite-plus/test'
import {QueueStore} from '@main/stores/QueueStore.js'
import {makeItem} from '../shared/fixtures.js'

describe('IMP-066 test hygiene, isolation, and observability', () => {
	it('M-309: node project uses lightweight tests/setup.node.ts without testing-library DOM imports', () => {
		const setupPath = path.resolve('tests/setup.node.ts')
		expect(existsSync(setupPath)).toBe(true)
		const setupText = readFileSync(setupPath, 'utf8')
		expect(setupText).not.toContain('@testing-library')
		const viteConfig = readFileSync(path.resolve('vite.config.ts'), 'utf8')
		expect(viteConfig).toContain("setupFiles: ['tests/setup.node.ts']")
	})

	it('M-153: vite.config.ts declares a coverage configuration for critical folders', () => {
		const viteConfig = readFileSync(path.resolve('vite.config.ts'), 'utf8')
		expect(viteConfig).toContain('coverage:')
		expect(viteConfig).toContain('src/main/services/**')
		expect(viteConfig).toContain('src/shared/**')
	})

	it('M-308: installAndroidBridge returns a teardown function to restore window globals', () => {
		const bridge = readFileSync(path.resolve('apps/android/src/bridge/installAndroidBridge.ts'), 'utf8')
		expect(bridge).toContain('export function installAndroidBridge(): () => void')
	})

	it('M-305: QueueStore.save writes once for a batch of 10 rows instead of once per row', async () => {
		const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'queue-write-count-'))
		const writeSpy = vi.spyOn(fs, 'writeFile')
		try {
			const store = new QueueStore(dir)
			const batch = Array.from({length: 10}, (_, i) => makeItem({id: `batch-${i}`, status: 'pending'}))
			const result = await store.save(batch)
			expect(result.ok).toBe(true)
			expect(writeSpy.mock.calls.length).toBeLessThanOrEqual(2)
		} finally {
			writeSpy.mockRestore()
			await fs.rm(dir, {recursive: true, force: true})
		}
	})

	it('M-307 & M-311: scheduled YouTube drift workflow exists with failure notification', () => {
		const workflow = readFileSync(path.resolve('.github/workflows/youtube-url-contract.yml'), 'utf8')
		expect(workflow).toMatch(/^\s*schedule:/m)
		expect(workflow).toContain('notify:')
	})
})
