import {expect, test} from '@playwright/test'
import type {Page} from '@playwright/test'

const STEPS = ['playlistItems', 'playlistPresets', 'options', 'confirm'] as const
const VIEWPORTS = [
	{name: 'desktop', width: 1280, height: 800, expectsSidebar: true},
	{name: 'tablet', width: 900, height: 760, expectsSidebar: false},
	{name: 'min-window', width: 720, height: 760, expectsSidebar: false},
	{name: 'mobile', width: 390, height: 844, expectsSidebar: false}
] as const

async function checkNoHorizontalOverflow(page: Page): Promise<{scrollWidth: number; clientWidth: number; stageWidth: number; stageScrollWidth: number}> {
	// A step slides in after load; until it stands, its offset counts as overflow. Spinners never end, so they are left out.
	await page.evaluate(async () => {
		const ending = document.getAnimations().filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity)
		await Promise.all(ending.map(animation => animation.finished.catch(() => undefined)))
	})
	return page.evaluate(() => {
		const root = document.documentElement
		const stage = document.querySelector<HTMLElement>('[data-testid="wizard-scrollport"]')
		return {scrollWidth: root.scrollWidth, clientWidth: root.clientWidth, stageWidth: stage?.clientWidth ?? root.clientWidth, stageScrollWidth: stage?.scrollWidth ?? root.scrollWidth}
	})
}

for (const vp of VIEWPORTS) {
	test(`[${vp.name}] redesigned playlist wizard has zero horizontal overflow and adapts Blueprint across steps`, async ({page}) => {
		await page.setViewportSize({width: vp.width, height: vp.height})

		for (const step of STEPS) {
			await page.goto(`/?scenario=playlist-normal&mockStep=${step}&theme=dark`)
			await page.waitForSelector('[data-testid="wizard-steps"]')
			await page.waitForSelector('[data-testid="wizard-panel"]')

			const overflow = await checkNoHorizontalOverflow(page)
			expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1)
			expect(overflow.stageScrollWidth).toBeLessThanOrEqual(overflow.stageWidth + 1)

			if (vp.expectsSidebar) {
				await expect(page.getByTestId('wizard-summary')).toBeVisible()
				await expect(page.getByTestId('wizard-blueprint-trigger')).toBeHidden()
			} else {
				await expect(page.getByTestId('wizard-summary')).toBeHidden()
				await expect(page.getByTestId('wizard-blueprint-trigger')).toBeVisible()
			}
		}
	})
}

test('[mobile] Blueprint drawer sheet opens with live summary and queue button', async ({page}) => {
	await page.setViewportSize({width: 390, height: 844})
	await page.goto('/?scenario=playlist-normal&mockStep=playlistPresets&theme=light')
	await page.waitForSelector('[data-testid="wizard-blueprint-trigger"]')

	await page.getByTestId('wizard-blueprint-trigger').click()
	const sheet = page.getByTestId('wizard-blueprint-sheet')
	await expect(sheet).toBeVisible()
	await expect(sheet.getByTestId('wizard-summary-rows')).toBeVisible()
	await expect(sheet.getByTestId('blueprint-queue-now')).toBeVisible()
})

test('[playlist] search filter, shortest sort, and inline profile toggles work interactively', async ({page}) => {
	await page.setViewportSize({width: 1280, height: 800})
	await page.goto('/?scenario=playlist-normal&theme=dark')
	await page.waitForSelector('[data-testid="playlist-search-input"]')

	await page.getByTestId('playlist-sort-duration-asc').click()
	await expect(page.getByTestId('playlist-sort-duration-asc')).toHaveAttribute('aria-pressed', 'true')

	await page.getByTestId('toggle-inline-profiles').click()
	await expect(page.getByTestId('toggle-inline-profiles')).toHaveAttribute('aria-pressed', 'true')
	await expect(page.locator('[data-testid^="inline-profile-"]').first()).toBeVisible()

	await page.getByTestId('playlist-search-input').fill('__no_such_track_xyz__')
	await expect(page.getByTestId('playlist-search-empty')).toBeVisible()
	await page.getByTestId('playlist-search-empty').getByRole('button').click()
	await expect(page.locator('[data-testid^="playlist-item-row-"]').first()).toBeVisible()
})

test('[rtl+zoom] wizard stepper and cards keep zero overflow in he locale at uiZoom 1.25', async ({page}) => {
	// The interface size is the window's zoom, which a page sees as a smaller window.
	await page.setViewportSize({width: 900 / 1.25, height: 760 / 1.25})
	await page.goto('/?scenario=playlist-normal&mockStep=options&locale=he&theme=dark')
	await page.waitForSelector('[data-testid="step-options"]')

	const overflow = await checkNoHorizontalOverflow(page)
	expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1)
	expect(overflow.stageScrollWidth).toBeLessThanOrEqual(overflow.stageWidth + 1)
})

test('[summary] a long value leaves room beside its label', async ({page}) => {
	await page.setViewportSize({width: 1160, height: 840})
	await page.goto('/?scenario=single-review-subtitles')
	for (const code of ['en', 'es', 'ja', 'en-orig']) await page.locator(`[data-testid="options-subtitles-card"] [id$="-${code}-label"]`).click()
	const row = page.getByTestId('wizard-summary-subtitles')
	await expect(row).toContainText('Japanese')

	const space = await row.evaluate(element => {
		const textBox = (selector: string): DOMRect => {
			const range = document.createRange()
			range.selectNodeContents(element.querySelector(selector)!)
			return range.getBoundingClientRect()
		}
		return textBox('dd').left - textBox('dt').right
	})
	expect(space).toBeGreaterThanOrEqual(8)
})
