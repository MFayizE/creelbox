import {test, expect} from '@playwright/test'
import type {Page} from '@playwright/test'

async function openScenario(page: Page, scenario: string): Promise<void> {
	await page.goto(`/?scenario=${scenario}`)
	await page.waitForSelector('[data-testid="app-root"]')
}

// The wizard step slides in (translateX) for 0.2 s after load. Playwright's
// boundingBox() reads float32 quad corners, so a fractional offset mid-slide
// turns a 1152 px panel into 1152.00006; measure once finite animations end.
// Spinners loop forever, so only animations that end are awaited.
async function settleAnimations(page: Page): Promise<void> {
	await page.evaluate(() =>
		Promise.all(
			document
				.getAnimations()
				.filter(animation => animation.effect?.getComputedTiming().iterations !== Infinity)
				.map(animation => animation.finished.catch(() => undefined))
		)
	)
}

async function openQueueScenario(page: Page, scenario: string): Promise<void> {
	await openScenario(page, scenario)
	await page.getByTestId('home-tab-queue').click()
	await expect(page.getByTestId('queue-manager-tab')).toBeVisible()
}

test('queue manager scenario states hydrate without walking a fake download', async ({page}) => {
	for (const [scenario, status] of [
		['queue-active', 'running'],
		['queue-pending', 'pending'],
		['queue-mixed-selection', 'running'],
		['queue-errors', 'error'],
		['queue-artifacts', 'done']
	] as const) {
		await openQueueScenario(page, scenario)
		await expect(page.locator('[data-testid^="queue-manager-row-"]').first()).toHaveAttribute('data-status', status)
	}
})

test('paused scheduler shows the banner and Resume queue starts waiting items', async ({page}) => {
	await openQueueScenario(page, 'queue-scheduler-paused')

	const banner = page.getByTestId('queue-paused-banner')
	await expect(banner).toBeVisible()
	await expect(banner).toContainText('The queue is paused')
	await expect(page.locator('[data-testid^="queue-manager-row-"]').first()).toHaveAttribute('data-status', 'pending')
	await expect(page.getByTestId('queue-pause-all')).toBeDisabled()

	await page.getByTestId('queue-resume-from-banner').click()

	await expect(banner).toBeHidden()
	await expect(page.locator('[data-testid^="queue-manager-row-"]').first()).toHaveAttribute('data-status', 'running')
})

test('cancel all on a paused queue clears the scheduler pause state', async ({page}) => {
	await openQueueScenario(page, 'queue-scheduler-paused')
	await expect(page.getByTestId('queue-pause-all')).toBeDisabled()

	// Cancel all and Clear completed live in the toolbar's menu now: the design
	// sheet gives them no place of their own beside the filters.
	await page.getByTestId('queue-queue-menu').click()
	await page.getByTestId('queue-cancel-all').click()
	await page.getByTestId('queue-cancel-all-confirm').click()

	await expect(page.getByTestId('queue-paused-banner')).toBeHidden()
	await expect(page.getByTestId('queue-pause-all')).toBeEnabled()
})

test('"Clear completed" button appears for completed scenario items', async ({page}) => {
	await openQueueScenario(page, 'queue-artifacts')

	await page.getByTestId('queue-queue-menu').click()
	await expect(page.getByTestId('btn-clear-completed')).toBeVisible()
	await page.keyboard.press('Escape')
	await expect(page.locator('[data-testid^="queue-manager-row-"]').first()).toHaveAttribute('data-status', 'done')
})

test('"Clear completed" removes terminal scenario items and keeps queue manager open', async ({page}) => {
	await openQueueScenario(page, 'queue-artifacts')

	await page.getByTestId('queue-queue-menu').click()
	await page.getByTestId('btn-clear-completed').click()

	await expect(page.getByTestId('queue-manager-tab')).toBeVisible()
	await expect(page.locator('[data-testid^="queue-manager-row-"]')).toHaveCount(0)
	await expect(page.getByTestId('queue-manager-tab')).toContainText('Queued downloads will appear here')
})

test('screenshot - Clear button in queue manager toolbar for completed scenario', async ({page}) => {
	await openQueueScenario(page, 'queue-artifacts')

	const manager = page.getByTestId('queue-manager-tab')
	const box = await manager.boundingBox()
	if (!box) {
		throw new Error('Expected queue manager bounding box before queue-clear-button screenshot capture')
	}
	await page.screenshot({path: 'tests/browser/screenshots/queue-clear-button.png', clip: {x: box.x, y: box.y, width: box.width, height: box.height}})
	await page.getByTestId('queue-queue-menu').click()
	await expect(page.getByTestId('btn-clear-completed')).toBeVisible()
})

// The Downloads tab resolves a quick download (P2-R38): Cancel on a probing
// row, the probe error alert's guidance on a failed one, the answers on a
// needs-choice one; the badge counts the rows that need the user, and the
// toasts carry their actions.
test('quick download rows carry their actions, the badge counts them, and the toasts offer View', async ({page}) => {
	await openScenario(page, 'queue-quick-download')

	const added = page.locator('[data-sonner-toast]', {hasText: 'Added: youtube.com · jNQXAC9IVRw'})
	await expect(added.getByRole('button', {name: 'View'})).toBeVisible()
	const failedToast = page.locator('[data-sonner-toast]', {hasText: "Couldn't prepare"})
	await expect(failedToast.getByRole('button', {name: 'Retry'})).toBeVisible()
	await expect(failedToast.getByRole('button', {name: 'View'})).toBeVisible()
	await expect(page.getByTestId('downloads-attention-badge')).toHaveText('3')

	await failedToast.getByRole('button', {name: 'View'}).click()
	await expect(page.getByTestId('queue-manager-tab')).toBeVisible()
	await expect(page.getByTestId('queue-manager-row-qd-failed')).toHaveAttribute('data-highlighted', 'true')

	await expect(page.getByTestId('queue-cancel-probing-qd-probing')).toBeVisible()
	const failed = page.getByTestId('queue-attention-qd-failed')
	await expect(failed.getByTestId('bot-wall-notice')).toContainText('Probe was limited')
	await expect(failed.getByRole('button', {name: 'Retry'})).toBeVisible()
	const capped = page.getByTestId('queue-attention-qd-capped')
	for (const name of ['All videos', 'First 100', 'Review']) await expect(capped.getByRole('button', {name})).toBeVisible()
	await expect(page.getByTestId('queue-attention-qd-listed').getByRole('button')).toHaveText(['All videos', 'Review'])

	await page.getByTestId('queue-cancel-probing-qd-probing').click()
	await expect(page.getByTestId('queue-manager-row-qd-probing')).toHaveCount(0)
})

// The table takes the height the window has left and scrolls inside itself:
// a 5000-row queue must neither push the page into scrolling nor render every row.
for (const viewport of [
	{width: 1024, height: 760},
	{width: 1800, height: 1000}
]) {
	test(`Downloads fills a ${viewport.width}x${viewport.height} window and scrolls a large queue inside the table`, async ({page}) => {
		await page.setViewportSize(viewport)
		await openQueueScenario(page, 'queue-large')

		const layout = await page.evaluate(() => {
			const box = (testId: string): HTMLElement => {
				const element = document.querySelector<HTMLElement>(`[data-testid="${testId}"]`)
				if (!element) throw new Error(`Missing ${testId}`)
				return element
			}
			const scrollport = box('wizard-scrollport')
			const table = box('queue-manager-scroll')
			return {
				panelGap: scrollport.getBoundingClientRect().bottom - box('queue-manager-tab').getBoundingClientRect().bottom,
				pageOverflow: scrollport.scrollHeight - scrollport.clientHeight,
				tableHeight: table.clientHeight,
				tableScrolls: table.scrollHeight > table.clientHeight,
				renderedRows: document.querySelectorAll('[data-testid^="queue-manager-row-"]').length
			}
		})

		// Only the home's bottom padding sits between the panel and the window's edge.
		expect(layout.panelGap).toBeGreaterThanOrEqual(0)
		expect(layout.panelGap).toBeLessThan(32)
		expect(layout.pageOverflow).toBeLessThanOrEqual(1)
		expect(layout.tableHeight).toBeGreaterThan(viewport.height / 2)
		expect(layout.tableScrolls).toBe(true)
		expect(layout.renderedRows).toBeLessThan(60)
	})
}

test('on a wide window the URL tab keeps the wizard width while Downloads grows wider', async ({page}) => {
	await page.setViewportSize({width: 1800, height: 1000})
	await openScenario(page, 'queue-large')
	await settleAnimations(page)

	// The deck's column keeps its width however wide the window gets; only the
	// canvas behind it grows.
	const urlPanel = await page.getByTestId('deck-column').boundingBox()
	expect(urlPanel?.width).toBeLessThanOrEqual(72 * 16)

	await page.getByTestId('home-tab-queue').click()
	await settleAnimations(page)
	const queuePanel = await page.getByTestId('queue-manager-tab').boundingBox()
	expect(queuePanel?.width).toBeGreaterThan(92 * 16)
})

for (const viewport of [
	{width: 1440, height: 900},
	{width: 1100, height: 768},
	{width: 1024, height: 768},
	{width: 820, height: 700},
	{width: 700, height: 700},
	{width: 480, height: 800},
	{width: 375, height: 812}
]) {
	test(`Downloads chrome and actions fit cleanly at ${viewport.width}x${viewport.height}`, async ({page}) => {
		await page.setViewportSize(viewport)
		await openQueueScenario(page, 'queue-mixed-selection')
		await settleAnimations(page)

		const metrics = await page.evaluate(() => {
			const topBar = document.querySelector<HTMLElement>('[data-testid="console-top-bar"]')!
			const strip = document.querySelector<HTMLElement>('[data-testid="console-status-strip"]')!
			const topActions = [...document.querySelectorAll<HTMLElement>('[data-testid="queue-top-actions"] button')]
			const headers = document.querySelectorAll('table thead th').length
			const firstRow = document.querySelector<HTMLElement>('[data-testid^="queue-manager-row-"]')!
			const firstRowCells = firstRow.querySelectorAll('td').length
			const actionsBox = firstRow.querySelector<HTMLElement>('[data-testid^="queue-row-actions-"]')?.getBoundingClientRect()
			const cellBox = firstRow.querySelector<HTMLElement>('td:last-child')?.getBoundingClientRect()
			const scrollEl = document.querySelector<HTMLElement>('[data-testid="queue-manager-scroll"]')!

			return {
				docOverflow: document.documentElement.scrollWidth - window.innerWidth,
				topBarRight: topBar.getBoundingClientRect().right,
				stripRight: strip.getBoundingClientRect().right,
				clippedTopAction: topActions.some(btn => btn.getBoundingClientRect().right > window.innerWidth + 1),
				headers,
				firstRowCells,
				tableOverflowX: scrollEl.scrollWidth - scrollEl.clientWidth,
				actionOverflowCell: actionsBox && cellBox ? actionsBox.left < cellBox.left - 1 || actionsBox.right > cellBox.right + 1 : false
			}
		})

		expect(metrics.docOverflow).toBeLessThanOrEqual(1)
		expect(metrics.topBarRight).toBeLessThanOrEqual(viewport.width + 1)
		expect(metrics.stripRight).toBeLessThanOrEqual(viewport.width + 1)
		expect(metrics.clippedTopAction).toBe(false)
		expect(metrics.firstRowCells).toBe(metrics.headers)
		if (viewport.width >= 700) {
			expect(metrics.tableOverflowX).toBeLessThanOrEqual(1)
			expect(metrics.actionOverflowCell).toBe(false)
		}
	})
}

test('Card view fits 375x812 with error buttons inside cards, and overlay Inspector drawer opens/closes below 1100px', async ({page}) => {
	await page.setViewportSize({width: 375, height: 812})
	await openQueueScenario(page, 'queue-errors')
	await settleAnimations(page)

	await expect(page.getByTestId('queue-inspector')).toBeHidden()
	await page.getByTestId('queue-inspector-toggle').click()
	await expect(page.getByTestId('queue-inspector')).toBeVisible()
	await page.getByTestId('queue-inspector-close').click()
	await expect(page.getByTestId('queue-inspector')).toBeHidden()

	await page.getByTestId('queue-view-cards').click()
	const cardMetrics = await page.evaluate(() => {
		const card = document.querySelector<HTMLElement>('[data-testid^="queue-card-"]')!
		const cardBox = card.getBoundingClientRect()
		const buttons = [...card.querySelectorAll<HTMLElement>('button')]
		return {docOverflow: document.documentElement.scrollWidth - window.innerWidth, cardRight: cardBox.right, buttonOverflow: buttons.some(btn => btn.getBoundingClientRect().right > cardBox.right + 1)}
	})

	expect(cardMetrics.docOverflow).toBeLessThanOrEqual(1)
	expect(cardMetrics.cardRight).toBeLessThanOrEqual(376)
	expect(cardMetrics.buttonOverflow).toBe(false)
})

test('Downloads and Inspector fill an ultra-wide window edge-to-edge when Inspector is open or closed', async ({page}) => {
	await page.setViewportSize({width: 2200, height: 1000})
	await openQueueScenario(page, 'queue-mixed-selection')
	await settleAnimations(page)

	const openLayout = await page.evaluate(() => {
		const inspector = document.querySelector<HTMLElement>('[data-testid="queue-inspector"]')!.getBoundingClientRect()
		const topBar = document.querySelector<HTMLElement>('[data-testid="console-top-bar"]')!.getBoundingClientRect()
		const strip = document.querySelector<HTMLElement>('[data-testid="console-status-strip"]')!.getBoundingClientRect()
		return {inspectorRight: inspector.right, inspectorTop: inspector.top, inspectorBottom: inspector.bottom, topBarBottom: topBar.bottom, stripTop: strip.top}
	})

	expect(openLayout.inspectorRight).toBeGreaterThanOrEqual(2199)
	expect(Math.abs(openLayout.inspectorTop - openLayout.topBarBottom)).toBeLessThanOrEqual(1)
	expect(Math.abs(openLayout.inspectorBottom - openLayout.stripTop)).toBeLessThanOrEqual(1)

	await page.getByTestId('queue-inspector-toggle').click()
	await expect(page.getByTestId('queue-inspector')).toBeHidden()

	const closedMainRight = await page.evaluate(() => document.querySelector<HTMLElement>('[data-testid="queue-manager-main"]')!.getBoundingClientRect().right)
	expect(closedMainRight).toBeGreaterThanOrEqual(2199)
})

for (const locale of ['en', 'de', 'ru'] as const) {
	test(`[${locale}] column headings stay inside their columns`, async ({page}) => {
		await page.setViewportSize({width: 1024, height: 860})
		await page.goto(`/?scenario=queue-parallel&locale=${locale}`)
		await page.getByTestId('home-tab-queue').click()
		await expect(page.getByTestId('queue-manager-row-queue-parallel-1')).toBeVisible()

		const headings = await page.locator('th[data-column-id]').evaluateAll(cells =>
			cells.map(cell => {
				const button = cell.querySelector('button[aria-label]') ?? cell
				const label = button.querySelector('span')
				return {column: cell.getAttribute('data-column-id'), past: Math.round(button.getBoundingClientRect().right - cell.getBoundingClientRect().right), cut: label !== null && label.scrollWidth > label.clientWidth}
			})
		)

		expect(headings.filter(heading => heading.past > 0)).toEqual([])
		// The default widths are chosen for the English words; a longer word of another language may end in an ellipsis.
		if (locale === 'en') expect(headings.filter(heading => heading.cut)).toEqual([])
	})
}

test('the size of a download is shown whole at the default widths', async ({page}) => {
	await page.setViewportSize({width: 1024, height: 860})
	await openQueueScenario(page, 'queue-artifacts')
	const size = page.locator('[data-testid^="queue-manager-row-"]').getByText('137 MiB', {exact: true})
	await expect(size).toBeVisible()
	// Room for the longest size too, "1,023 MiB".
	const room = await size.evaluate(element => ({text: element.scrollWidth, box: element.clientWidth}))
	expect(room.text).toBeLessThanOrEqual(room.box)
	expect(room.box).toBeGreaterThanOrEqual(56)
})

test('a long word for Retry stays inside the cell of a failed download', async ({page}) => {
	await page.setViewportSize({width: 1024, height: 860})
	await page.goto('/?scenario=queue-errors&locale=de')
	await page.getByTestId('home-tab-queue').click()
	const retry = page.locator('[data-testid^="queue-row-retry-"]').first()
	await expect(retry).toHaveAccessibleName('Erneut versuchen')
	const past = await retry.evaluate(element => element.closest('td')!.getBoundingClientRect().left - element.getBoundingClientRect().left)
	expect(past).toBeLessThanOrEqual(0)
})
