import {describe, expect, it} from 'vite-plus/test'
import {checkPackageLicences, generateNpmNoticesBlock, PERMITTED_LICENCES} from '../../scripts/check-licences.js'

describe('check-licences (M-165 step b, OD-046)', () => {
	it('allows permitted SPDX licences and fails closed on unknown or disallowed ones', () => {
		const result = checkPackageLicences(
			[
				{name: 'zod', version: '3.25.0', license: 'MIT'},
				{name: 'mystery', version: '0.1.0', license: 'UNKNOWN'},
				{name: 'proprietary', version: '2.0.0', license: 'UNLICENSED'}
			],
			PERMITTED_LICENCES
		)
		expect(result.disallowed.map(p => p.name)).toEqual(['mystery', 'proprietary'])
	})

	it('generates a deterministic sorted npm notices section', () => {
		const block = generateNpmNoticesBlock([
			{name: 'zod', version: '3.25.0', license: 'MIT'},
			{name: 'acorn', version: '8.19.2', license: 'MIT'}
		])
		expect(block.indexOf('acorn@8.19.2')).toBeLessThan(block.indexOf('zod@3.25.0'))
	})
})
