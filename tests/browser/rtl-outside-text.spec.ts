import {expect, test} from '@playwright/test'

// Titles and links come from outside the app and are mostly Latin. In a
// right-to-left interface a long one must still be cut at its end: with its
// first words gone, one row cannot be told from the next.
const PLACES = [
	{name: 'a row of the Downloads table', path: '/?scenario=queue-parallel&showcase=1', tab: 'queue', text: '[data-testid="queue-title"]'},
	{name: 'the link under it', path: '/?scenario=queue-parallel&showcase=1', tab: 'queue', text: '[data-testid="queue-url"]'},
	{name: 'a row of a playlist', path: '/?scenario=playlist-long-titles', tab: null, text: '[data-testid="playlist-item-title"]'}
] as const

test('[ar] a short title stays beside its picture', async ({page}) => {
	await page.setViewportSize({width: 1160, height: 760})
	await page.goto('/?scenario=playlist-normal&showcase=1&locale=ar')
	const title = page.getByTestId('playlist-item-title').first()
	await expect(title).toBeVisible()
	const gap = await title.evaluate(element => {
		const text = document.createRange()
		text.selectNodeContents(element)
		return element.getBoundingClientRect().right - text.getBoundingClientRect().right
	})
	expect(gap).toBeLessThanOrEqual(1)
})

for (const place of PLACES) {
	test(`[ar] ${place.name} keeps its first letter`, async ({page}) => {
		await page.setViewportSize({width: 900, height: 760})
		await page.goto(`${place.path}&locale=ar`)
		if (place.tab) await page.getByTestId(`home-tab-${place.tab}`).click()
		const text = page.locator(place.text).first()
		await expect(text).toBeVisible()

		const seen = await text.evaluate(element => {
			const node = document.createTreeWalker(element, NodeFilter.SHOW_TEXT).nextNode()!
			const first = document.createRange()
			first.setStart(node, 0)
			first.setEnd(node, 1)
			const letter = first.getBoundingClientRect()
			const box = element.getBoundingClientRect()
			return {inside: letter.left >= box.left - 1 && letter.right <= box.right + 1, cut: element.scrollWidth > element.clientWidth}
		})
		// Otherwise the text is whole and proves nothing.
		expect(seen.cut).toBe(true)
		expect(seen.inside).toBe(true)
	})
}

// Digits and Latin letters keep their order inside right-to-left text only when
// something tells the browser that they belong together.
const FACTS = [
	{name: 'the total size', scenario: 'single-8k-hdr', text: '[data-testid="step-formats"] .text-title.tabular-nums'},
	{name: 'the file type', scenario: 'single-8k-hdr', text: '[data-testid="saves-as-trigger"] bdi'},
	{name: 'the size of a stream', scenario: 'single-8k-hdr', text: '[data-testid="video-column"] [data-format-row] td:has-text("GiB")'},
	{name: 'the bitrate of a stream', scenario: 'single-8k-hdr', text: '[data-testid="audio-column"] [data-format-row] td:has-text("kbps")'}
] as const

for (const fact of FACTS) {
	test(`[he] ${fact.name} reads from left to right`, async ({page}) => {
		await page.setViewportSize({width: 1160, height: 840})
		await page.goto(`/?scenario=${fact.scenario}&locale=he`)
		const text = page.locator(fact.text).first()
		await expect(text).toBeVisible()
		const lefts = await text.evaluate(element => {
			const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
			const found: number[] = []
			for (let node = walker.nextNode(); node; node = walker.nextNode()) {
				for (const {index} of node.textContent!.matchAll(/[~.\w]/g)) {
					const range = document.createRange()
					range.setStart(node, index)
					range.setEnd(node, index + 1)
					found.push(range.getBoundingClientRect().left)
				}
			}
			return found
		})
		expect(lefts.length).toBeGreaterThan(3)
		expect(lefts).toEqual([...lefts].sort((a, b) => a - b))
	})
}

test('[he] a resolution and its other name keep their distance', async ({page}) => {
	await page.setViewportSize({width: 1160, height: 840})
	await page.goto('/?scenario=single-8k-hdr&locale=he')
	const alias = page.locator('[data-testid="video-column"] [data-format-row]').getByText('8K', {exact: true}).first()
	await expect(alias).toBeVisible()
	const gap = await alias.evaluate(element => {
		const name = document.createRange()
		name.selectNodeContents(element.previousSibling!)
		return name.getBoundingClientRect().left - element.getBoundingClientRect().right
	})
	expect(gap).toBeGreaterThanOrEqual(4)
})
