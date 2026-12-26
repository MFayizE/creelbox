import {describe, expect, it} from 'vite-plus/test'
import {androidVersionCode} from '../../scripts/androidVersion.js'

describe('androidVersionCode (M-316)', () => {
	it('computes strictly increasing version codes with core * 100 + n and 99 for final', () => {
		const v100Old = 1_000_000
		const v101Beta1 = androidVersionCode('1.0.1-beta.1')
		const v101Beta2 = androidVersionCode('1.0.1-beta.2')
		const v101Final = androidVersionCode('1.0.1')
		const v102Beta1 = androidVersionCode('1.0.2-beta.1')

		expect(v101Beta1).toBe(100_000_101)
		expect(v101Beta2).toBe(100_000_102)
		expect(v101Final).toBe(100_000_199)
		expect(v102Beta1).toBe(100_000_201)

		expect(v101Beta1).toBeGreaterThan(v100Old)
		expect(v101Beta2).toBeGreaterThan(v101Beta1)
		expect(v101Final).toBeGreaterThan(v101Beta2)
		expect(v102Beta1).toBeGreaterThan(v101Final)
	})

	it('orders alpha, beta, and rc prereleases below the final version', () => {
		expect(androidVersionCode('1.2.3-alpha.1')).toBeLessThan(androidVersionCode('1.2.3'))
		expect(androidVersionCode('1.2.3-beta.1')).toBeLessThan(androidVersionCode('1.2.3'))
		expect(androidVersionCode('1.2.3-rc.1')).toBeLessThan(androidVersionCode('1.2.3'))
	})

	it('rejects invalid versions and out-of-range prerelease numbers', () => {
		expect(() => androidVersionCode('not-a-version')).toThrow()
		expect(() => androidVersionCode('1.0.1-beta.0')).toThrow()
		expect(() => androidVersionCode('1.0.1-beta.99')).toThrow()
		expect(() => androidVersionCode('1.0.1-nightly.1')).toThrow()
	})
})
