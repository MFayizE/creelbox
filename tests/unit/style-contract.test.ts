import {readdirSync, readFileSync} from 'node:fs'
import path from 'node:path'
import postcss, {type Root, type Rule} from 'postcss'
import {converter, parse, wcagContrast, type Color, type Rgb} from 'culori'
import {describe, expect, it} from 'vite-plus/test'

// Enforces DESIGN.md §8: one contract, defined by the base stylesheet; every
// other stylesheet sets exactly that contract in both schemes and nothing else;
// nothing outside them touches it; every pair keeps AA contrast.
//
// Read from disk, not from the style registry. A stylesheet says which it is by
// the selectors it uses -- `:root`/`.dark` for the base, `[data-style='x']` for
// an overlay -- so this holds whether the app ships one appearance or several,
// and keeps checking contrast after the registry is gone. What the registry
// promises (a sheet per registered style, no renderer code naming a style id)
// is the registry's own claim and is asserted in style-registry.test.ts.

const RENDERER = path.resolve(__dirname, '../../src/renderer/src')
const STYLES_DIR = path.join(RENDERER, 'styles')
const SCHEMES = ['light', 'dark'] as const
type Scheme = (typeof SCHEMES)[number]
type Tokens = Map<string, string>
interface Sheet {
	name: string
	isBase: boolean
	tokens: Record<Scheme, Tokens>
}

function readCss(file: string): Root {
	return postcss.parse(readFileSync(file, 'utf8'), {from: file})
}

const baseSelectors: Record<Scheme, string> = {light: ':root', dark: '.dark'}
function overlaySelectors(name: string): Record<Scheme, string> {
	return {light: `:root[data-style='${name}']`, dark: `:root[data-style='${name}'].dark`}
}

// Each stylesheet: exactly one rule per scheme, holding only custom properties.
// That shape is what makes the contract and the contrast below checkable at all.
function readSheet(name: string): Sheet {
	const root = readCss(path.join(STYLES_DIR, `${name}.css`))
	const tokens: Record<Scheme, Tokens> = {light: new Map(), dark: new Map()}
	const seen: string[] = []
	const rules: Rule[] = []
	root.each(node => {
		if (node.type === 'comment') return
		if (node.type !== 'rule') throw new Error(`${name}.css: only rules are allowed, found ${node.type}`)
		rules.push(node)
		seen.push(node.selector)
	})

	const overlay = overlaySelectors(name)
	const matches = (shape: Record<Scheme, string>): boolean => [...seen].sort().join('|') === [shape.light, shape.dark].sort().join('|')
	const isBase = matches(baseSelectors)
	if (!isBase && !matches(overlay)) {
		throw new Error(`${name}.css: selectors ${seen.join(', ')} are neither the base pair (${baseSelectors.light}, ${baseSelectors.dark}) nor this sheet's own (${overlay.light}, ${overlay.dark})`)
	}
	const selectors = isBase ? baseSelectors : overlay

	for (const rule of rules) {
		const scheme = SCHEMES.find(candidate => selectors[candidate] === rule.selector)
		if (!scheme) throw new Error(`${name}.css: unexpected selector ${rule.selector}`)
		rule.each(child => {
			if (child.type === 'comment') return
			if (child.type !== 'decl' || !child.prop.startsWith('--')) throw new Error(`${name}.css: only custom properties are allowed, found ${child.toString()}`)
			tokens[scheme].set(child.prop, child.value)
		})
	}
	return {name, isBase, tokens}
}

const SHEETS: Sheet[] = readdirSync(STYLES_DIR)
	.filter(entry => entry.endsWith('.css'))
	.map(entry => entry.replace(/\.css$/, ''))
	.sort()
	.map(readSheet)

const BASE = SHEETS.find(sheet => sheet.isBase)
if (!BASE) throw new Error(`no base stylesheet in ${STYLES_DIR}: exactly one must use ${baseSelectors.light} and ${baseSelectors.dark}`)
const CONTRACT = [...BASE.tokens.light.keys()].sort()

function walkFiles(dir: string, accept: (file: string) => boolean): string[] {
	return readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
		const full = path.join(dir, entry.name)
		if (entry.isDirectory()) return walkFiles(full, accept)
		return accept(full) ? [full] : []
	})
}

describe('style contract completeness', () => {
	it('has exactly one base stylesheet', () => {
		expect(SHEETS.filter(sheet => sheet.isBase).map(sheet => sheet.name)).toHaveLength(1)
	})

	// A sheet nobody imports is dead, and an import with no sheet behind it stops
	// the bundle dead -- a deleted stylesheet left `@import './styles/aurora.css'`
	// in styles.css and every build job failed on it. Neither shows up above:
	// this test reads the sheets straight off disk, and jsdom stubs CSS imports,
	// so the bundler was the only thing that knew. Now this knows too.
	it('imports every stylesheet from styles.css, and imports nothing that is missing', () => {
		const imported = [...readFileSync(path.join(RENDERER, 'styles.css'), 'utf8').matchAll(/@import\s+'\.\/styles\/([^']+)\.css'/g)].map(match => match[1])
		expect(imported.sort()).toEqual(SHEETS.map(sheet => sheet.name).sort())
	})

	it('has a non-empty contract that the base defines for both schemes', () => {
		expect(CONTRACT.length).toBeGreaterThan(0)
		expect([...BASE.tokens.dark.keys()].sort()).toEqual(CONTRACT)
	})

	it.each(SHEETS.map(sheet => sheet.name))('%s sets exactly the contract in both schemes', name => {
		const sheet = SHEETS.find(candidate => candidate.name === name)!
		for (const scheme of SCHEMES) {
			expect([...sheet.tokens[scheme].keys()].sort(), `${name} ${scheme}`).toEqual(CONTRACT)
		}
	})
})

describe('style isolation', () => {
	const otherCss = walkFiles(RENDERER, file => file.endsWith('.css') && path.dirname(file) !== STYLES_DIR)

	it('never declares a contract token outside the style stylesheets', () => {
		const contract = new Set(CONTRACT)
		const leaks = otherCss.flatMap(file => {
			const found: string[] = []
			readCss(file).walkDecls(decl => {
				if (contract.has(decl.prop)) found.push(`${path.relative(RENDERER, file)}: ${decl.prop}`)
			})
			return found
		})
		expect(leaks).toEqual([])
	})

	it('never selects on a style outside the style stylesheets', () => {
		const files = [...otherCss, ...walkFiles(RENDERER, file => /\.(ts|tsx)$/.test(file))]
		const offenders = files.filter(file => readFileSync(file, 'utf8').includes('[data-style'))
		expect(offenders.map(file => path.relative(RENDERER, file))).toEqual([])
	})
})

describe('style contrast (WCAG AA)', () => {
	const toRgb = converter('rgb')

	function resolveColor(tokens: Tokens, value: string, depth = 0): Rgb {
		const reference = /^var\((--[a-z0-9-]+)\)$/.exec(value.trim())
		if (reference) {
			const next = tokens.get(reference[1])
			if (next === undefined || depth > 8) throw new Error(`unresolved ${value}`)
			return resolveColor(tokens, next, depth + 1)
		}
		const color: Color | undefined = parse(value)
		if (!color) throw new Error(`not a colour: ${value}`)
		return toRgb(color)
	}

	// A translucent colour is judged where it sits: composited over what is below it.
	function over(top: Rgb, below: Rgb): Rgb {
		const alpha = top.alpha ?? 1
		const mix = (front: number, back: number): number => front * alpha + back * (1 - alpha)
		return {mode: 'rgb', r: mix(top.r, below.r), g: mix(top.g, below.g), b: mix(top.b, below.b)}
	}

	const PAIRS: readonly {text: string; surface: string}[] = [
		{text: '--foreground', surface: '--background'},
		{text: '--card-foreground', surface: '--card'},
		{text: '--popover-foreground', surface: '--popover'},
		{text: '--muted-foreground', surface: '--background'},
		{text: '--muted-foreground', surface: '--card'},
		{text: '--muted-foreground', surface: '--popover'},
		{text: '--text-subtle', surface: '--card'},
		{text: '--text-subtle', surface: '--background'},
		{text: '--text-subtle', surface: '--secondary'},
		{text: '--text-subtle', surface: '--surface-tile'},
		{text: '--text-subtle', surface: '--surface-chrome'},
		{text: '--text-subtle', surface: '--accent'},
		{text: '--text-subtle', surface: '--popover'},
		{text: '--muted-foreground', surface: '--secondary'},
		{text: '--muted-foreground', surface: '--accent'},
		{text: '--selected-foreground', surface: '--card'},
		{text: '--selected-foreground', surface: '--background'},
		{text: '--selected-foreground', surface: '--secondary'},
		{text: '--foreground', surface: '--surface-stage'},
		{text: '--muted-foreground', surface: '--surface-stage'}
	]

	const cases = SHEETS.flatMap(sheet => SCHEMES.flatMap(scheme => PAIRS.map(pair => ({style: sheet.name, scheme, ...pair}))))

	it.each(cases)('$style $scheme: $text on $surface is at least 4.5:1', ({style, scheme, text, surface}) => {
		const tokens = SHEETS.find(sheet => sheet.name === style)!.tokens[scheme]
		const read = (token: string): Rgb => resolveColor(tokens, `var(${token})`)
		const canvas = read('--background')
		const surfaceColor = over(read(surface), canvas)
		const textColor = over(read(text), surfaceColor)
		expect(wcagContrast(textColor, surfaceColor)).toBeGreaterThanOrEqual(4.5)
	})

	// A picked row or option washes the surface it already sits on, not the bare
	// canvas, so its small print is read against the lighter of the two.
	it.each(['--card', '--popover', '--secondary'])("keeps a picked option's small print at 4.5:1 where it lies on %s", surface => {
		for (const scheme of SCHEMES) {
			const tokens = BASE.tokens[scheme]
			const read = (token: string): Rgb => resolveColor(tokens, `var(${token})`)
			const washed = over(read('--accent'), over(read(surface), read('--background')))
			expect(wcagContrast(read('--text-subtle'), washed), `${scheme} ${surface}`).toBeGreaterThanOrEqual(4.5)
		}
	})

	// Blackout: true black with neutral greys. A green or blue cast in one
	// surface makes the others beside it look dirty.
	it('gives no dark surface a colour cast', () => {
		for (const token of ['--background', '--card', '--popover', '--secondary', '--muted', '--surface-stage', '--surface-tile', '--surface-raised', '--surface-chrome', '--surface-rail']) {
			const {r, g, b} = resolveColor(BASE.tokens.dark, `var(${token})`)
			expect((Math.max(r, g, b) - Math.min(r, g, b)) * 255, token).toBeLessThanOrEqual(2)
		}
	})

	it('keeps the tick on a finished step readable on its green', () => {
		const stylesCss = readFileSync(path.join(RENDERER, 'styles.css'), 'utf8')
		const dark = stylesCss.indexOf('.dark {')
		const valueIn = (block: string, token: string): string => new RegExp(`${token}:\\s*([^;]+);`).exec(block)![1].trim()
		for (const block of [stylesCss.slice(stylesCss.indexOf(':root {'), dark), stylesCss.slice(dark)]) {
			const named = valueIn(block, '--success-foreground')
			const ink = named.startsWith('var(') ? valueIn(stylesCss, named.slice(4, -1)) : named
			expect(wcagContrast(toRgb(parse(ink)!), toRgb(parse(valueIn(block, '--success'))!))).toBeGreaterThanOrEqual(4.5)
		}
	})

	it('keeps the dark error red readable on its own tint, on every surface it is used on', () => {
		const stylesCss = readFileSync(path.join(RENDERER, 'styles.css'), 'utf8')
		const destructive = toRgb(parse(/--destructive:\s*([^;]+);/.exec(stylesCss.slice(stylesCss.indexOf('.dark {')))![1].trim())!)
		for (const surface of ['--background', '--card', '--popover', '--secondary']) {
			const below = resolveColor(BASE.tokens.dark, `var(${surface})`)
			expect(wcagContrast(destructive, over({...destructive, alpha: 0.2}, below)), surface).toBeGreaterThanOrEqual(4.5)
		}
	})

	it('forbids text-primary (lime on white) on links, badges, and icons in renderer components (M-008 / IMP-010)', () => {
		const componentsDir = path.join(RENDERER, 'components')
		const files = walkFiles(componentsDir, file => /\.(ts|tsx)$/.test(file))
		const offenders: string[] = []
		for (const file of files) {
			const content = readFileSync(file, 'utf8')
			const matches = content.match(/\btext-primary(?!-foreground)\b/g)
			if (matches) {
				offenders.push(`${path.relative(RENDERER, file)} (${matches.length})`)
			}
		}
		expect(offenders).toEqual([])
	})

	// A `dark:hover:` fill in the shared style outranks the `hover:` fill of the
	// button that wears it, in dark only: the picked profile's lime tile went dark
	// under its dark icon.
	it('gives the ghost button no hover fill of its own for the dark scheme', () => {
		const btnVariants = readFileSync(path.join(RENDERER, 'components/ui/button.variants.ts'), 'utf8')
		expect(/ghost: '([^']+)'/.exec(btnVariants)?.[1]).not.toContain('dark:hover:')
	})

	it('underlines link variants at rest using text-selected-foreground (M-008 / OD-009)', () => {
		const btnVariants = readFileSync(path.join(RENDERER, 'components/ui/button.variants.ts'), 'utf8')
		const badgeSrc = readFileSync(path.join(RENDERER, 'components/ui/badge.tsx'), 'utf8')
		expect(btnVariants).toContain("link: 'text-selected-foreground underline underline-offset-4")
		expect(badgeSrc).toContain("link: 'text-selected-foreground underline underline-offset-4")
	})

	it('keeps light-theme destructive and warning tokens >= 4.5:1 on white card (M-095 / IMP-052)', () => {
		const stylesCss = readFileSync(path.join(RENDERER, 'styles.css'), 'utf8')
		const lightBlock = stylesCss.slice(stylesCss.indexOf(':root {'), stylesCss.indexOf('.dark {'))
		const destructiveMatch = /--destructive:\s*([^;]+);/.exec(lightBlock)
		const warningMatch = /--warning:\s*([^;]+);/.exec(lightBlock)
		expect(destructiveMatch).not.toBeNull()
		expect(warningMatch).not.toBeNull()
		const white = toRgb(parse('#ffffff')!)
		const destructive = toRgb(parse(destructiveMatch![1].trim())!)
		const warning = toRgb(parse(warningMatch![1].trim())!)
		expect(wcagContrast(destructive, white)).toBeGreaterThanOrEqual(4.5)
		expect(wcagContrast(warning, white)).toBeGreaterThanOrEqual(4.5)
		// Also verify tinted badge surface (10% destructive / 12% warning over white)
		expect(wcagContrast(destructive, over({...destructive, alpha: 0.1}, white))).toBeGreaterThanOrEqual(4.5)
		expect(wcagContrast(warning, over({...warning, alpha: 0.12}, white))).toBeGreaterThanOrEqual(4.5)
	})

	it('uses a dark visible thumb and edge on light-theme checked Switch (M-096 / IMP-052)', () => {
		const switchSrc = readFileSync(path.join(RENDERER, 'components/ui/switch.tsx'), 'utf8')
		expect(switchSrc).toContain('data-checked:bg-primary-foreground')
		expect(switchSrc).toContain('data-checked:border-selected-foreground')
	})

	it('defaults Alert to a non-urgent role so static notices do not announce as alerts (M-282 / IMP-052)', () => {
		const alertSrc = readFileSync(path.join(RENDERER, 'components/ui/alert.tsx'), 'utf8')
		expect(alertSrc).not.toContain('role="alert"')
	})

	it('uses --accent-border and a tick icon on checked RadioGroupChip (M-097 / IMP-052)', () => {
		const radioSrc = readFileSync(path.join(RENDERER, 'components/ui/radio-group.tsx'), 'utf8')
		expect(radioSrc).toContain('data-checked:border-accent-border')
		expect(radioSrc).toContain('data-checked:bg-accent')
		expect(radioSrc).toContain('Check')
		const themeSrc = readFileSync(path.join(RENDERER, 'components/system/ThemeToggle.tsx'), 'utf8')
		expect(themeSrc).toContain('border-accent-border bg-accent')
	})

	it('defines --control-edge >= 3:1 in both themes and wires it to checkboxes (M-098 / IMP-052)', () => {
		const stylesCss = readFileSync(path.join(RENDERER, 'styles.css'), 'utf8')
		const lightBlock = stylesCss.slice(stylesCss.indexOf(':root {'), stylesCss.indexOf('.dark {'))
		const darkBlock = stylesCss.slice(stylesCss.indexOf('.dark {'))
		const lightEdge = /--control-edge:\s*([^;]+);/.exec(lightBlock)
		const darkEdge = /--control-edge:\s*([^;]+);/.exec(darkBlock)
		expect(lightEdge).not.toBeNull()
		expect(darkEdge).not.toBeNull()
		for (const [scheme, edge] of [
			['light', lightEdge],
			['dark', darkEdge]
		] as const) {
			for (const surface of ['--card', '--secondary']) {
				expect(wcagContrast(toRgb(parse(edge![1].trim())!), resolveColor(BASE.tokens[scheme], `var(${surface})`)), `${scheme} edge on ${surface}`).toBeGreaterThanOrEqual(3)
			}
		}
		const checkboxSrc = readFileSync(path.join(RENDERER, 'components/ui/checkbox.tsx'), 'utf8')
		expect(checkboxSrc).toContain('border-control-edge')
		const snifferSrc = readFileSync(path.join(RENDERER, 'components/explore/ExploreSniffer.tsx'), 'utf8')
		expect(snifferSrc).toContain('border-control-edge')
	})

	it('uses --ring instead of lime --primary for focus marks across table handles and search fields (M-099 / IMP-052)', () => {
		const headerSrc = readFileSync(path.join(RENDERER, 'components/queue/QueueTableHeaderRow.tsx'), 'utf8')
		expect(headerSrc).toContain('focus-visible:after:bg-ring')
		expect(headerSrc).not.toContain('focus-visible:after:bg-primary')
		const stylesCss = readFileSync(path.join(RENDERER, 'styles.css'), 'utf8')
		expect(stylesCss).not.toMatch(/\.explore-url-pill:focus-within\s*\{[^}]*var\(--primary\)/)
		for (const rel of ['components/wizard/DownloadProfilesSettingsTab.tsx', 'components/wizard/ProfileLibraryToolbar.tsx', 'components/wizard/UrlStreamDeck.tsx']) {
			const src = readFileSync(path.join(RENDERER, rel), 'utf8')
			expect(src, `${rel} should not use focus-within:border-primary`).not.toContain('focus-within:border-primary')
		}
	})

	it('applies persisted/system theme class in main.tsx before first React render without inline scripts (M-280 / IMP-052)', () => {
		const mainSrc = readFileSync(path.join(RENDERER, 'main.tsx'), 'utf8')
		const indexHtml = readFileSync(path.resolve(RENDERER, '../index.html'), 'utf8')
		expect(mainSrc).toContain("classList.toggle('dark'")
		expect(mainSrc.indexOf("classList.toggle('dark'")).toBeLessThan(mainSrc.indexOf('createRoot('))
		expect(indexHtml).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i)
	})

	it('aligns DESIGN.md header tokens with minimal.css and current Creelbox look (M-345 / IMP-052)', () => {
		const designMd = readFileSync(path.resolve(RENDERER, '../../../DESIGN.md'), 'utf8')
		const header = designMd.slice(0, designMd.indexOf('---', 4))
		expect(header).not.toContain('#157584')
		expect(header).not.toContain('#070a12')
		expect(header).toContain('#a7ff00')
		expect(header).toContain('#071b18')
		expect(header).toContain('#0e3d2e')
	})
})
