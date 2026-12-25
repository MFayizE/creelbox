import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

const ROOT = path.resolve(import.meta.dirname, '../..')

function readMinimumReleaseAge(filePath: string): string | null {
	const text = readFileSync(filePath, 'utf8')
	const match = /^\s*minimumReleaseAge\s*=\s*(\d+)/m.exec(text)
	return match ? match[1] : null
}

describe('IMP-019 bunfig.toml coverage (M-170)', () => {
	it('gives apps/android its own bunfig.toml with the same minimumReleaseAge as root', () => {
		const rootBunfig = path.join(ROOT, 'bunfig.toml')
		const androidBunfig = path.join(ROOT, 'apps/android/bunfig.toml')
		expect(existsSync(androidBunfig)).toBe(true)
		expect(readMinimumReleaseAge(androidBunfig)).toBe(readMinimumReleaseAge(rootBunfig))
		expect(readFileSync(androidBunfig, 'utf8')).toMatch(/^\s*auto\s*=\s*"disable"/m)
	})
})
