import {readFileSync} from 'node:fs'
import path from 'node:path'
import postcss, {type AtRule, type Declaration, type Root, type Rule} from 'postcss'
import {parse, wcagContrast} from 'culori'
import {describe, expect, it} from 'vite-plus/test'

const CSS_PATH = path.resolve(__dirname, '../src/ui/androidPrototype.css')

type Theme = 'light' | 'dark'

const THEME_SELECTORS: Record<Theme, readonly string[]> = {dark: ["html[data-theme='dark']", 'html.dark'], light: ["html[data-theme='light']"]}

function readCss(): Root {
	return postcss.parse(readFileSync(CSS_PATH, 'utf8'), {from: CSS_PATH})
}

function collectThemeTokens(root: Root, theme: Theme): Map<string, string> {
	const tokens = new Map<string, string>()
	const accepted = THEME_SELECTORS[theme]
	root.walkRules(rule => {
		const selectors = rule.selectors.map(selector => selector.trim())
		if (!selectors.some(selector => selector === ':root' || accepted.includes(selector))) return
		rule.each(child => {
			if (child.type === 'decl' && child.prop.startsWith('--')) {
				tokens.set(child.prop, child.value.trim())
			}
		})
	})
	return tokens
}

function resolveValue(value: string, tokens: Map<string, string>, seen = new Set<string>()): string {
	const match = value.trim().match(/^var\((--[^,)\s]+)(?:,\s*(.+))?\)$/)
	if (!match) return value.trim()
	const [, varName, fallback] = match
	if (seen.has(varName)) throw new Error(`Circular CSS variable: ${varName}`)
	seen.add(varName)
	const resolved = tokens.get(varName)
	if (resolved !== undefined) return resolveValue(resolved, tokens, seen)
	if (fallback !== undefined) return resolveValue(fallback, tokens, seen)
	throw new Error(`Undefined CSS variable: ${varName}`)
}

function resolveRuleDecl(root: Root, selectorTarget: string, props: readonly string[], theme: Theme): string | undefined {
	const acceptedThemes = THEME_SELECTORS[theme]
	let value: string | undefined
	root.walkRules(rule => {
		if (rule.parent?.type === 'atrule') return
		const selectors = rule.selectors.map(selector => selector.trim())
		const matchesBase = selectors.includes(selectorTarget)
		const matchesThemed = acceptedThemes.some(prefix => selectors.includes(`${prefix} ${selectorTarget}`))
		if (!matchesBase && !matchesThemed) return
		rule.each(child => {
			if (child.type === 'decl' && props.includes(child.prop)) {
				value = child.value.trim()
			}
		})
	})
	return value
}

function getReducedMotionBlocks(root: Root): AtRule[] {
	const blocks: AtRule[] = []
	root.walkAtRules('media', atRule => {
		if (atRule.params.replace(/\s+/g, ' ').trim() === '(prefers-reduced-motion: reduce)') {
			blocks.push(atRule)
		}
	})
	return blocks
}

function findDeclInRule(rule: Rule, prop: string): Declaration | undefined {
	let found: Declaration | undefined
	rule.each(child => {
		if (child.type === 'decl' && child.prop === prop) found = child
	})
	return found
}

describe('androidPrototype.css style contract', () => {
	it.each(['light', 'dark'] as const)('keeps .cb-btn-danger text contrast >= 4.5:1 in %s theme', theme => {
		const root = readCss()
		const tokens = collectThemeTokens(root, theme)
		const rawFg = resolveRuleDecl(root, '.cb-btn-danger', ['color'], theme)
		const rawBg = resolveRuleDecl(root, '.cb-btn-danger', ['background', 'background-color'], theme)
		expect(rawFg, `.cb-btn-danger color in ${theme}`).toBeDefined()
		expect(rawBg, `.cb-btn-danger background in ${theme}`).toBeDefined()

		const fgHex = resolveValue(rawFg!, tokens)
		const bgHex = resolveValue(rawBg!, tokens)
		const fg = parse(fgHex)
		const bg = parse(bgHex)
		expect(fg, `valid color for ${fgHex}`).toBeDefined()
		expect(bg, `valid color for ${bgHex}`).toBeDefined()

		const ratio = wcagContrast(fg!, bg!)
		expect(ratio, `.cb-btn-danger contrast (${fgHex} on ${bgHex}) in ${theme} theme`).toBeGreaterThanOrEqual(4.5)
	})

	it('stops endless animations under prefers-reduced-motion: reduce', () => {
		const root = readCss()
		const blocks = getReducedMotionBlocks(root)
		expect(blocks.length).toBeGreaterThan(0)

		const durationRules: Rule[] = []
		for (const block of blocks) {
			block.walkRules(rule => {
				if (findDeclInRule(rule, 'animation-duration')) {
					durationRules.push(rule)
				}
			})
		}
		expect(durationRules.length).toBeGreaterThan(0)

		for (const rule of durationRules) {
			const iteration = findDeclInRule(rule, 'animation-iteration-count')
			expect(iteration?.value, `animation-iteration-count in ${rule.selector}`).toBe('1')
			expect(iteration?.important, `animation-iteration-count !important in ${rule.selector}`).toBe(true)
		}
	})

	it('renders calm static indeterminate indicators under prefers-reduced-motion: reduce', () => {
		const root = readCss()
		const blocks = getReducedMotionBlocks(root)
		const matchedSelectors = new Set<string>()

		for (const block of blocks) {
			block.walkRules(rule => {
				for (const selector of rule.selectors) {
					const trimmed = selector.trim()
					if (trimmed === '.cb-shimmer::after' || trimmed === '.cb-prog.indeterminate > span') {
						const animation = findDeclInRule(rule, 'animation')
						const transform = findDeclInRule(rule, 'transform')
						expect(animation?.value, `animation stopped for ${trimmed}`).toBe('none')
						expect(transform?.value, `transform reset for ${trimmed}`).toBe('none')
						matchedSelectors.add(trimmed)
					}
				}
			})
		}

		expect(matchedSelectors).toContain('.cb-shimmer::after')
		expect(matchedSelectors).toContain('.cb-prog.indeterminate > span')
	})
})
