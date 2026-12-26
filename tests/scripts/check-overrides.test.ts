import {describe, expect, it} from 'vite-plus/test'
import {auditOverrides, OVERRIDE_REASONS} from '../../scripts/check-overrides.js'

describe('check-overrides (M-175, M-329)', () => {
	it('flags undocumented overrides', () => {
		const report = auditOverrides({'unknown-pkg': '1.0.0'}, OVERRIDE_REASONS)
		expect(report.undocumented).toEqual(['unknown-pkg'])
	})

	it('recognizes known overrides and reports pending-removal entries honestly', () => {
		const report = auditOverrides({'app-builder-lib': '26.18.1', 'js-yaml': '4.3.3'}, OVERRIDE_REASONS)
		expect(report.undocumented).toEqual([])
		expect(report.pendingRemoval).toEqual([])

		const synthetic = auditOverrides({'old-pkg': '1.0.0', 'app-builder-lib': '26.18.1'}, {'old-pkg': {reason: 'pending', pendingRemoval: true}, 'app-builder-lib': {reason: 'keep'}})
		expect(synthetic.undocumented).toEqual([])
		expect(synthetic.pendingRemoval).toEqual(['old-pkg'])
	})
})
