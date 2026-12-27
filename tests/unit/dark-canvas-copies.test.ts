import {readFileSync} from 'node:fs'
import path from 'node:path'
import postcss from 'postcss'
import {describe, expect, it} from 'vite-plus/test'
import {buildMainWindowOptions} from '@main/windowPresentation.js'

// The dark canvas is one colour, `--background` under `.dark` in minimal.css.
// Everything that paints before that stylesheet loads -- the desktop window,
// both boot pages, Android's system splash and bars -- has to write the same
// colour again by hand. One copy left behind is a flash of the old colour at
// every start, and nothing else in the suite would notice it.

const ROOT = path.resolve(__dirname, '../..')
const read = (file: string): string => readFileSync(path.join(ROOT, file), 'utf8')

function darkToken(file: string, selector: string, token: string): string {
	let value: string | undefined
	postcss.parse(read(file)).walkRules(rule => {
		if (!rule.selectors.includes(selector)) return
		rule.walkDecls(token, decl => void (value = decl.value))
	})
	if (value === undefined) throw new Error(`${file}: ${selector} sets no ${token}`)
	return value.toLowerCase()
}

function matches(file: string, pattern: RegExp): string[] {
	const found = [...read(file).matchAll(pattern)].map(match => match[1].toLowerCase())
	if (found.length === 0) throw new Error(`${file}: nothing matches ${pattern}`)
	return found
}

// The boot pages set the colour for dark first and again for a forced dark
// theme; the light values in between are not this test's subject.
function darkBootColours(file: string): string[] {
	return matches(file, /--boot-splash-bg:\s*(#[0-9a-f]{6})/gi).filter(colour => colour !== '#f8faf8')
}

const CANVAS = darkToken('src/renderer/src/styles/minimal.css', '.dark', '--background')

describe('the dark canvas has one colour everywhere', () => {
	it('is true black', () => {
		expect(CANVAS).toBe('#000000')
	})

	it('paints the desktop window before the page loads', () => {
		expect(buildMainWindowOptions('dark', false).backgroundColor).toBe(CANVAS)
		expect(buildMainWindowOptions('system', true).backgroundColor).toBe(CANVAS)
	})

	it('paints the desktop boot page, for the system scheme and for a forced one', () => {
		expect(darkBootColours('src/renderer/index.html')).toEqual([CANVAS, CANVAS])
	})

	it("previews itself in Settings' theme picker", () => {
		const styles = read('src/renderer/src/styles.css')
		expect(/\.settings-theme-mock-dark\s*\{\s*background:\s*([^;]+);/.exec(styles)?.[1]).toBe(CANVAS)
		expect(/\.settings-theme-mock-system\s*\{\s*background:\s*linear-gradient\(135deg,\s*(#[0-9a-f]{6}) 50%/.exec(styles)?.[1]).toBe(CANVAS)
	})

	it('paints Android from the system splash to the first screen', () => {
		expect(darkToken('apps/android/src/ui/androidPrototype.css', 'html.dark', '--bg')).toBe(CANVAS)
		expect(darkBootColours('apps/android/index.html')).toEqual([CANVAS])
		expect(matches('apps/android/index.html', /name="theme-color" content="(#[0-9a-f]{6})"/gi)).toEqual([CANVAS])
		expect(new Set(matches('apps/android/capacitor.config.ts', /backgroundColor: '(#[0-9a-f]{6})'/gi))).toEqual(new Set([CANVAS]))
		expect(matches('apps/android/src/bridge/capacitorRuntime.ts', /isDark \? '(#[0-9a-f]{6})'/gi)).toEqual([CANVAS])
		expect(new Set(matches('apps/android/android/app/src/main/res/values/colors.xml', /name="colorPrimary(?:Dark)?">(#[0-9a-f]{6})</gi))).toEqual(new Set([CANVAS]))
	})
})
