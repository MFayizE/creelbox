import axe, {type AxeResults, type Result, type RunOptions} from 'axe-core'
import {z} from 'zod'

export const knownAccessibilityFaultSchema = z.object({rule: z.string().min(1), finding: z.string().regex(/^M-\d+$/), scenario: z.string().min(1).optional(), theme: z.enum(['light', 'dark']).optional(), reason: z.string().min(1)})

export const knownAccessibilityFaultsFileSchema = z.object({entries: z.array(knownAccessibilityFaultSchema)})

export type KnownAccessibilityFault = z.infer<typeof knownAccessibilityFaultSchema>
export type KnownAccessibilityFaultsFile = z.infer<typeof knownAccessibilityFaultsFileSchema>

export async function runAxeAudit(context: axe.ElementContext = document.body, options: RunOptions = {}): Promise<AxeResults> {
	return axe.run(context, {
		// jsdom cannot compute real rendered color contrast; browser spec runs it.
		rules: {'color-contrast': {enabled: false}, ...options.rules},
		...options
	})
}

export function unexpectedAxeViolations(violations: readonly Result[], known: readonly KnownAccessibilityFault[], scope: {scenario?: string; theme?: 'light' | 'dark'} = {}): Result[] {
	return violations.filter(violation => {
		const isKnown = known.some(entry => {
			if (entry.rule !== violation.id) return false
			if (entry.scenario && scope.scenario && entry.scenario !== scope.scenario) return false
			if (entry.theme && scope.theme && entry.theme !== scope.theme) return false
			return true
		})
		return !isKnown
	})
}
