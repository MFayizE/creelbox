// @vitest-environment node
import {readdirSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

const RENDERER_SRC = path.resolve(__dirname, '../../src/renderer/src')

function walkTs(dir: string): string[] {
	return readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
		const full = path.join(dir, entry.name)
		if (entry.isDirectory()) return walkTs(full)
		return /\.(?:ts|tsx)$/.test(entry.name) ? [full] : []
	})
}

describe('settings write queue guard (M-062)', () => {
	it('allows window.appApi.settings.update only inside src/renderer/src/store/systemSlice.ts', () => {
		const offenders: string[] = []
		for (const file of walkTs(RENDERER_SRC)) {
			const rel = path.relative(RENDERER_SRC, file).replace(/\\/g, '/')
			if (rel === 'store/systemSlice.ts') continue
			if (readFileSync(file, 'utf8').includes('settings.update(')) offenders.push(rel)
		}
		expect(offenders).toEqual([])
	})
})
