import {readFileSync} from 'node:fs'
import path from 'node:path'
import postcss, {type AtRule, type Declaration, type Root, type Rule} from 'postcss'
import {parse, wcagContrast} from 'culori'
import {describe, expect, it} from 'vite-plus/test'

const CSS_PATH = path.resolve(__dirname, '../src/ui/androidPrototype.css')
const DESKTOP_CSS_PATH = path.resolve(__dirname, '../../../src/renderer/src/styles/minimal.css')
const CAP_CONFIG_PATH = path.resolve(__dirname, '../capacitor.config.ts')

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

function contrastRatio(fgHex: string, bgHex: string): number {
	const fg = parse(fgHex)
	const bg = parse(bgHex)
	expect(fg, `valid color for ${fgHex}`).toBeDefined()
	expect(bg, `valid color for ${bgHex}`).toBeDefined()
	return wcagContrast(fg!, bg!)
}

describe('androidPrototype.css style contract', () => {
	it.each(['light', 'dark'] as const)('keeps .cb-btn-danger text contrast >= 4.5:1 in %s theme', theme => {
		const root = readCss()
		const tokens = collectThemeTokens(root, theme)
		const rawFg = resolveRuleDecl(root, '.cb-btn-danger', ['color'], theme)
		const rawBg = resolveRuleDecl(root, '.cb-btn-danger', ['background', 'background-color'], theme)
		expect(rawFg, `.cb-btn-danger color in ${theme}`).toBeDefined()
		expect(rawBg, `.cb-btn-danger background in ${theme}`).toBeDefined()
		expect(contrastRatio(resolveValue(rawFg!, tokens), resolveValue(rawBg!, tokens))).toBeGreaterThanOrEqual(4.5)
	})

	it.each(['light', 'dark'] as const)('keeps every text colour readable on every surface in %s theme', theme => {
		const tokens = collectThemeTokens(readCss(), theme)
		const misses: string[] = []
		for (const text of ['--fg', '--fg-2', '--fg-3', '--acc-fg', '--ok', '--warn', '--err', '--info']) {
			for (const surface of ['--bg', '--surf-1', '--surf-2', '--surf-3', '--nav-bg', '--input']) {
				const ratio = contrastRatio(tokens.get(text)!, tokens.get(surface)!)
				if (ratio < 4.5) misses.push(`${text} on ${surface}: ${ratio.toFixed(2)}`)
			}
		}
		expect(misses).toEqual([])
	})

	// Both apps are one product: the phone's dark scheme is the desktop's.
	it('takes its dark colours from the desktop stylesheet', () => {
		const phone = collectThemeTokens(readCss(), 'dark')
		const desktop = new Map<string, string>()
		postcss.parse(readFileSync(DESKTOP_CSS_PATH, 'utf8')).walkRules('.dark', rule => rule.walkDecls(decl => void desktop.set(decl.prop, decl.value)))
		for (const [here, there] of [
			['--bg', '--background'],
			['--surf-1', '--card'],
			['--surf-2', '--secondary'],
			['--nav-bg', '--surface-chrome'],
			['--input', '--surface-tile'],
			['--toast', '--popover'],
			['--fg', '--foreground'],
			['--fg-2', '--muted-foreground'],
			['--fg-3', '--text-subtle'],
			['--acc-fg', '--selected-foreground']
		] as const) {
			expect(phone.get(here), `${here} and ${there}`).toBe(desktop.get(there))
		}
	})

	it.each(['.cb-sheet-body > *', '.cb-onboard-scroll > *'])('lets %s keep its height, because its parent scrolls', selector => {
		expect(resolveRuleDecl(readCss(), selector, ['flex-shrink'], 'dark')).toBe('0')
	})

	it('stops endless animations under prefers-reduced-motion: reduce', () => {
		const root = readCss()
		const blocks = getReducedMotionBlocks(root)
		expect(blocks.length).toBeGreaterThan(0)

		const durationRules: Rule[] = []
		for (const block of blocks) {
			block.walkRules(rule => {
				if (findDeclInRule(rule, 'animation-duration')) durationRules.push(rule)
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
						expect(findDeclInRule(rule, 'animation')?.value).toBe('none')
						expect(findDeclInRule(rule, 'transform')?.value).toBe('none')
						matchedSelectors.add(trimmed)
					}
				}
			})
		}
		expect(matchedSelectors).toContain('.cb-shimmer::after')
		expect(matchedSelectors).toContain('.cb-prog.indeterminate > span')
	})

	it('uses --border-acc (not lime --accent) for focus marks (M-100)', () => {
		const root = readCss()
		for (const sel of ['.cb-composer:focus-within', '.cb-url-ta:focus', '.cb-search-inp:focus', '.cb-exp-pill:focus-within']) {
			const border = resolveRuleDecl(root, sel, ['border-color'], 'light')
			expect(border, `border-color for ${sel}`).toBe('var(--border-acc)')
		}
		const lightTokens = collectThemeTokens(root, 'light')
		expect(contrastRatio(resolveValue('var(--border-acc)', lightTokens), resolveValue('var(--surf-1)', lightTokens))).toBeGreaterThanOrEqual(3)
		expect(contrastRatio(resolveValue('var(--border-acc)', lightTokens), resolveValue('var(--bg)', lightTokens))).toBeGreaterThanOrEqual(3)
	})

	// Lime on white is 1.24:1, so the light theme takes the darker green of the brand.
	it.each([
		['light', '#0e3d2e'],
		['dark', '#a7ff00']
	] as const)('fills a switch that is on with the full brand colour, in %s theme (M-100)', (theme, colour) => {
		const root = readCss()
		const tokens = collectThemeTokens(root, theme)
		for (const property of ['background', 'border-color']) {
			const track = resolveValue(resolveRuleDecl(root, '.cb-sw.on .cb-sw-track', [property], theme)!, tokens)
			expect(track, property).toBe(colour)
			for (const under of ['var(--surf-1)', 'var(--bg)']) expect(contrastRatio(track, resolveValue(under, tokens))).toBeGreaterThanOrEqual(3)
		}
	})

	it('keeps placeholder and muted --fg-3 text >= 4.5:1 in light and dark themes (M-279)', () => {
		const root = readCss()
		for (const theme of ['light', 'dark'] as const) {
			const tokens = collectThemeTokens(root, theme)
			const fg3 = resolveValue('var(--fg-3)', tokens)
			const surf1 = resolveValue('var(--surf-1)', tokens)
			const bg = resolveValue('var(--bg)', tokens)
			expect(contrastRatio(fg3, surf1), `--fg-3 on --surf-1 in ${theme}`).toBeGreaterThanOrEqual(4.5)
			expect(contrastRatio(fg3, bg), `--fg-3 on --bg in ${theme}`).toBeGreaterThanOrEqual(4.5)
		}
		expect(resolveRuleDecl(root, 'input::placeholder', ['color'], 'dark')).toBe('var(--fg-3)')
		expect(resolveRuleDecl(root, 'textarea::placeholder', ['color'], 'dark')).toBe('var(--fg-3)')
	})

	it('removes misleading unused desktop-colliding token names (M-281)', () => {
		const root = readCss()
		const rootTokens = collectThemeTokens(root, 'light')
		for (const dead of ['--primary', '--secondary', '--subtle', '--surface']) {
			expect(rootTokens.has(dead), `${dead} should be removed`).toBe(false)
		}
	})

	it('sets explicit color-scheme in both theme blocks (M-301)', () => {
		const root = readCss()
		let lightScheme: string | undefined
		let darkScheme: string | undefined
		root.walkRules(rule => {
			if (rule.selectors.some(s => s.trim() === "html[data-theme='light']")) {
				lightScheme = findDeclInRule(rule, 'color-scheme')?.value
			}
			if (rule.selectors.some(s => s.trim() === "html[data-theme='dark']" || s.trim() === 'html.dark')) {
				darkScheme = findDeclInRule(rule, 'color-scheme')?.value
			}
		})
		expect(lightScheme).toBe('light')
		expect(darkScheme).toBe('dark')
	})

	it('disables competing Capacitor SystemBars inset handling explicitly (M-297)', () => {
		const cfg = readFileSync(CAP_CONFIG_PATH, 'utf8')
		expect(cfg).toContain("insetsHandling: 'disable'")
	})

	it('protects sheets, settings overlay, Explore dock, and IME with safe-area insets (M-121)', () => {
		const root = readCss()
		expect(resolveRuleDecl(root, '.cb-sheet-bg', ['padding-bottom'], 'dark')).toContain('--inset-ime')
		expect(resolveRuleDecl(root, '.cb-sheet-body', ['padding-bottom'], 'dark') ?? resolveRuleDecl(root, '.cb-sheet-body', ['padding'], 'dark')).toContain('--inset-bottom')
		// Settings has the same top bar as every screen: that bar carries the top inset, and only that bar.
		expect(resolveRuleDecl(root, '.cb-topbar', ['padding'], 'dark')).toContain('--inset-top')
		expect(resolveRuleDecl(root, '.cb-settings-overlay', ['padding'], 'dark')).not.toContain('--inset-top')
		expect(resolveRuleDecl(root, '.cb-settings-overlay .cb-body', ['padding-bottom', 'padding'], 'dark')).toContain('--inset-bottom')
		expect(resolveRuleDecl(root, '.cb-settings-overlay', ['padding-left', 'padding'], 'dark')).toContain('--inset-left')
		expect(resolveRuleDecl(root, '.cb-settings-overlay', ['padding-right', 'padding'], 'dark')).toContain('--inset-right')

		let railDockBottom: string | undefined
		root.walkAtRules('media', atRule => {
			if (atRule.params.includes('min-width: 680px')) {
				atRule.walkRules(rule => {
					if (rule.selectors.some(s => s.trim() === '.cb-exp-dock')) {
						railDockBottom = findDeclInRule(rule, 'padding-bottom')?.value ?? findDeclInRule(rule, 'padding')?.value
					}
				})
			}
		})
		expect(railDockBottom).toContain('--inset-bottom')
	})

	it('keeps a sheet on the screen while the keyboard is open', () => {
		const root = readCss()
		const height = resolveRuleDecl(root, '.cb-sheet', ['max-height'], 'dark')
		for (const part of ['86dvh', '100dvh', 'var(--inset-ime)', 'var(--inset-top)']) expect(height).toContain(part)
		// The keyboard covers the system's bar at the bottom, so that space counts once.
		expect(resolveRuleDecl(root, "html[data-ime-open='true'] body", ['--inset-bottom'], 'dark')).toBe('0px')
		expect(resolveRuleDecl(root, "html[data-ime-open='true'] .cb-toast", ['bottom'], 'dark')).toContain('var(--inset-ime)')
	})

	it.each(['light', 'dark'] as const)('shows the knob of a switch that is on, in %s theme', theme => {
		const root = readCss()
		const tokens = collectThemeTokens(root, theme)
		const knob = resolveValue(resolveRuleDecl(root, '.cb-sw.on .cb-sw-thumb', ['background'], theme)!, tokens)
		const track = resolveValue(resolveRuleDecl(root, '.cb-sw.on .cb-sw-track', ['background'], theme)!, tokens)
		expect(contrastRatio(knob, track)).toBeGreaterThanOrEqual(3)
	})

	it('keeps the names in the bottom bar apart at a large text size', () => {
		const root = readCss()
		expect(resolveRuleDecl(root, '.cb-nav-lbl', ['font-size'], 'dark')).toContain('var(--text-cap)')
		expect(resolveRuleDecl(root, '.cb-nav-lbl', ['text-overflow'], 'dark')).toBe('ellipsis')
		expect(resolveRuleDecl(root, '.cb-nav-item', ['min-width'], 'dark')).toBe('0')
	})

	it('makes everything that is pressed at least 48 px, on the narrowest phone too', () => {
		const root = readCss()
		const lastPart = (selector: string): string => selector.trim().split(/\s+/).at(-1) ?? ''
		const pressed = new Set<string>()
		root.walkDecls('cursor', decl => {
			if (decl.value === 'pointer') for (const selector of (decl.parent as Rule).selectors) pressed.add(lastPart(selector))
		})
		expect(pressed.size).toBeGreaterThan(10)
		const tooSmall: string[] = []
		root.walkRules(rule => {
			const selector = rule.selectors.find(one => pressed.has(lastPart(one)))
			if (!selector) return
			rule.each(child => {
				if (child.type !== 'decl' || !/^(min-)?(width|height)$/.test(child.prop)) return
				const px = /^(\d+)px$/.exec(child.value)
				if (px && Number(px[1]) < 48) tooSmall.push(`${selector} ${child.prop}: ${child.value}`)
			})
		})
		expect(tooSmall).toEqual([])
	})

	it('allows .cb-dialog to scroll cleanly at 200% font scale (M-125)', () => {
		const root = readCss()
		expect(resolveRuleDecl(root, '.cb-dialog', ['max-height'], 'dark')).toBe('100%')
		expect(resolveRuleDecl(root, '.cb-dialog', ['overflow-y'], 'dark')).toBe('auto')
	})

	it('keeps minimum font-size >= 12px and styles :disabled tonal buttons and :active feedback (M-302)', () => {
		const root = readCss()
		root.walkDecls('font-size', decl => {
			const px = decl.value.match(/^(\d+(?:\.\d+)?)px$/)
			if (px) expect(Number(px[1]), `font-size in ${decl.parent?.toString().slice(0, 60)}`).toBeGreaterThanOrEqual(12)
		})
		expect(resolveRuleDecl(root, '.cb-btn-tonal:disabled', ['opacity'], 'dark')).toBeDefined()
		for (const activeSel of ['.cb-q-hit:active', '.cb-sniff-pill:active', '.cb-set-cat-row:active', '.cb-seg-btn:active', '.cb-sw:active', '.cb-snack-undo:active', '.cb-btn-danger:active']) {
			expect(resolveRuleDecl(root, activeSel, ['opacity', 'transform', 'background', 'background-color'], 'dark'), `missing :active feedback for ${activeSel}`).toBeDefined()
		}
	})
})
