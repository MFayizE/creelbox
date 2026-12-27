import {expect, test} from '@playwright/test'
import type {Page} from '@playwright/test'

const VIEWPORTS = [
	{name: 'desktop', width: 1280, height: 800, locale: 'en'},
	{name: 'min-window', width: 640, height: 680, locale: 'en'},
	{name: 'mobile', width: 390, height: 844, locale: 'en'},
	{name: 'zoom-125', width: 576, height: 544, locale: 'en'},
	{name: 'zoom-150', width: 480, height: 453, locale: 'en'},
	{name: 'rtl-he', width: 1024, height: 760, locale: 'he'}
] as const

const SETTINGS_SECTIONS = ['appearance', 'behavior', 'files', 'downloads', 'network', 'playlists', 'profiles', 'cookies', 'explore', 'about'] as const
const STUDIO_TABS = ['basics', 'subtitles', 'save', 'extras'] as const

async function setupViewport(page: Page, width: number, height: number): Promise<void> {
	await page.setViewportSize({width, height})
	await page.evaluate(async () => document.fonts.ready)
}

async function assertNoHorizontalOverflow(page: Page, label: string, containerSelector?: string): Promise<void> {
	const report = await page.evaluate(selector => {
		const rootOverflow = document.documentElement.scrollWidth - window.innerWidth
		const container = selector ? document.querySelector(selector) : null
		const containerOverflow = container instanceof HTMLElement ? container.scrollWidth - container.clientWidth : 0
		return {rootOverflow, containerOverflow}
	}, containerSelector)
	expect(report.rootOverflow, `${label}: root horizontal overflow`).toBeLessThanOrEqual(2)
	expect(report.containerOverflow, `${label}: container horizontal overflow`).toBeLessThanOrEqual(2)
}

test.describe('Settings, Profiles Studio & URL Stream Deck responsive parity', () => {
	test.describe.configure({mode: 'parallel'})

	for (const vp of VIEWPORTS) {
		test(`Settings stays aligned without horizontal overflow (${vp.name})`, async ({page}) => {
			await setupViewport(page, vp.width, vp.height)
			await page.goto(`/?locale=${vp.locale}&theme=dark#settings`)
			await expect(page.getByTestId('settings-sections-appearance')).toBeVisible()

			if (vp.locale === 'he') {
				await page.waitForFunction(() => document.documentElement.dir === 'rtl')
			}

			for (const section of SETTINGS_SECTIONS) {
				await page.getByTestId(`settings-sections-${section}`).click()
				await expect(page.getByTestId(`settings-sections-${section}`)).toHaveAttribute('aria-current', 'page')
				await assertNoHorizontalOverflow(page, `${vp.name} settings-${section}`)
			}

			await page.getByTestId('settings-search').fill('Proxy')
			await expect(page.getByTestId('profiles-settings-proxy-url')).toBeVisible()
			await assertNoHorizontalOverflow(page, `${vp.name} settings-search`)
		})

		test(`Profiles dock, library & 4-tab Studio fit without horizontal overflow (${vp.name})`, async ({page}) => {
			await setupViewport(page, vp.width, vp.height)
			await page.goto(`/?locale=${vp.locale}&theme=dark#profiles`)
			await expect(page.getByTestId('pinned-profile-dock')).toBeVisible()
			await assertNoHorizontalOverflow(page, `${vp.name} profiles-grid`)

			await page.getByTestId('profiles-density-list').click()
			await expect(page.getByTestId('profiles-manage-tab')).toBeVisible()
			await assertNoHorizontalOverflow(page, `${vp.name} profiles-list`)

			await page.goto(`/?scenario=profiles-editor&locale=${vp.locale}&theme=dark`)
			await expect(page.getByTestId('profiles-editor-dialog')).toBeVisible()
			await expect(page.getByTestId('profiles-editor-recipe')).toBeVisible()

			for (const tab of STUDIO_TABS) {
				await page.getByTestId(`profiles-editor-tab-${tab}`).click()
				await assertNoHorizontalOverflow(page, `${vp.name} studio-${tab}`, '[data-testid="profiles-editor-dialog"]')
			}
		})

		test(`URL Stream Deck single, batch & dock fit without horizontal overflow (${vp.name})`, async ({page}) => {
			await setupViewport(page, vp.width, vp.height)
			await page.goto(`/?locale=${vp.locale}&theme=dark`)
			await expect(page.getByTestId('url-stream-deck')).toBeVisible()
			await expect(page.getByTestId('deck-blueprint-sample')).toBeVisible()
			await assertNoHorizontalOverflow(page, `${vp.name} deck-idle`)

			await page.getByTestId('profiles-main-input').fill('https://www.youtube.com/watch?v=dQw4w9WgXcQ\nhttps://vimeo.com/123456789')
			await expect(page.getByTestId('deck-batch')).toBeVisible()
			await expect(page.getByTestId('deck-batch-ready')).toBeVisible()
			await assertNoHorizontalOverflow(page, `${vp.name} deck-batch`)
		})
	}

	for (const theme of ['light', 'dark'] as const) {
		test(`the main button stays lime and still under the pointer (${theme})`, async ({page}) => {
			await setupViewport(page, 1024, 860)
			await page.goto(`/?locale=en&theme=${theme}`)
			await page.getByTestId('profiles-main-input').fill('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
			// The card about the link pushes the button down once it is read.
			await expect(page.getByTestId('deck-peek-title')).toBeVisible()
			const main = page.getByTestId('profiles-quick-download')
			await main.hover()
			await expect.poll(async () => main.evaluate(node => getComputedStyle(node).backgroundColor), {message: 'the hover shade of the brand lime'}).toBe('rgb(139, 214, 0)')
		})
	}

	// A control that lifts on hover slides out from under a pointer resting on its
	// lower edge, drops back, and is hovered again: it trembles without an end.
	test('nothing on the URL screen moves away from the pointer', async ({page}) => {
		await setupViewport(page, 1024, 860)
		await page.goto('/?locale=en')
		await page.getByTestId('profiles-main-input').fill('https://www.youtube.com/watch?v=dQw4w9WgXcQ')
		await expect(page.getByTestId('deck-peek-title')).toBeVisible()

		for (const control of [page.getByTestId('profiles-quick-download'), page.getByTestId('profiles-interactive-download'), page.getByTestId('deck-profile-strip').getByRole('button').first()]) {
			await page.mouse.move(2, 2)
			const box = await control.boundingBox()
			if (!box) throw new Error('the control should be on screen')
			await page.mouse.move(box.x + box.width / 2, box.y + box.height - 0.5)
			const tops = await control.evaluate(
				node =>
					new Promise<number[]>(resolve => {
						const seen: number[] = []
						const sample = (): void => {
							seen.push(node.getBoundingClientRect().top)
							if (seen.length < 40) requestAnimationFrame(sample)
							else resolve(seen)
						}
						requestAnimationFrame(sample)
					})
			)
			expect(new Set(tops)).toEqual(new Set([box.y]))
		}
	})
})

test('[deck] the site name fits on the picture of the pasted link', async ({page}) => {
	await page.goto('/?scenario=profiles-home-clipboard-single')
	const site = page.getByTestId('deck-peek-site')
	await expect(site).toHaveText('youtube.com')
	const fit = await site.evaluate(element => ({past: element.getBoundingClientRect().right - element.parentElement!.getBoundingClientRect().right, cut: element.scrollWidth > element.clientWidth}))
	expect(fit.past).toBeLessThanOrEqual(0)
	expect(fit.cut).toBe(false)
})
