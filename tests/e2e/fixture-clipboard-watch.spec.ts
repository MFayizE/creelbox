import {expect, test} from '@playwright/test'
import {FIXTURE_VIDEO_IDS} from './fixtureHarness.js'
import {withFixtureProductApp} from './fixtureProductE2E.js'
import {withClipboardLock} from './clipboardLock.js'
import {writeClipboard} from './fixtureWorkflow.js'

test.describe.configure({mode: 'serial'})

async function withClipboardWatchEnabled(run: () => Promise<void>): Promise<void> {
	const previous = process.env.CREELBOX_E2E_ENABLE_CLIPBOARD_WATCH
	process.env.CREELBOX_E2E_ENABLE_CLIPBOARD_WATCH = '1'
	try {
		await run()
	} finally {
		if (previous === undefined) delete process.env.CREELBOX_E2E_ENABLE_CLIPBOARD_WATCH
		else process.env.CREELBOX_E2E_ENABLE_CLIPBOARD_WATCH = previous
	}
}

test('Electron clipboard watcher fills an empty field, offers a link over a full one, and hints at bulk links', async () => {
	test.setTimeout(90_000)
	// ClipboardWatcher only polls while the window is focused AND visible, so the
	// behavior under test cannot exist in a hidden window. This is a real product
	// guarantee, not a test limitation — Creelbox reads the clipboard only when the
	// user is looking at it. CI runs visible (xvfb) and still covers this.
	test.skip(process.env.CREELBOX_E2E_HEADLESS === '1', 'clipboard watching is focus-gated and needs a visible window')

	// The whole test needs the clipboard to itself: it writes several times and
	// waits for the watcher to react, so a parallel worker writing in any of
	// those gaps would be seen as a new candidate.
	await withClipboardLock(async () =>
		withClipboardWatchEnabled(async () => {
			await withFixtureProductApp(
				{
					userDataPrefix: 'creelbox-fixture-clipboard-user-',
					outputPrefix: 'creelbox-fixture-clipboard-out-',
					settings: settings => {
						settings.common.clipboardWatchEnabled = true
					}
				},
				async ({app, page, urls}) => {
					const input = page.locator('[data-testid="profiles-main-input"]')
					const firstUrl = urls.video(FIXTURE_VIDEO_IDS[0])
					await page.bringToFront()
					await writeClipboard(app, firstUrl)
					await expect(input).toHaveValue(firstUrl, {timeout: 5_000})

					await page.locator('[data-testid="url-clear"]').click()
					await expect(input).toHaveValue('')

					const bulkRaw = [FIXTURE_VIDEO_IDS[1], FIXTURE_VIDEO_IDS[2]].map(urls.video).join('\n')
					await writeClipboard(app, bulkRaw)
					// ca33d7d: multi-URL clipboards only produce a hint toast — the
					// watcher never fills the deck with a batch on its own.
					await expect(page.locator('[data-sonner-toast]', {hasText: 'Multiple links copied — use Bulk URLs'})).toBeVisible({timeout: 5_000})
					await expect(input).toHaveValue('')

					// A link copied over a field that already holds something is
					// offered on the deck's radar, never pasted over the text: the
					// field only changes when the offer is taken.
					await input.fill(urls.video(FIXTURE_VIDEO_IDS[4]))
					const offeredUrl = urls.video(FIXTURE_VIDEO_IDS[3])
					await writeClipboard(app, offeredUrl)
					const radar = page.locator('[data-testid="deck-clipboard-radar"]')
					await expect(radar).toBeVisible({timeout: 5_000})
					await expect(page.locator('[data-testid="deck-clipboard-url"]')).toHaveText(offeredUrl)
					await expect(input).toHaveValue(urls.video(FIXTURE_VIDEO_IDS[4]))

					await page.locator('[data-testid="deck-clipboard-use"]').click()
					await expect(input).toHaveValue(offeredUrl)
					await expect(radar).toHaveCount(0)
				}
			)
		})
	)
})

test('Paste button takes the copied link again after the watcher used it, and sends several links to Bulk URLs', async () => {
	test.setTimeout(90_000)
	// Reading the clipboard from the page needs a focused document, so this
	// shares the watcher test's visible-window requirement.
	test.skip(process.env.CREELBOX_E2E_HEADLESS === '1', 'reading the clipboard from the page needs a focused, visible window')

	await withClipboardLock(async () =>
		withClipboardWatchEnabled(async () => {
			await withFixtureProductApp(
				{
					userDataPrefix: 'creelbox-fixture-paste-user-',
					outputPrefix: 'creelbox-fixture-paste-out-',
					settings: settings => {
						settings.common.clipboardWatchEnabled = true
					}
				},
				async ({app, page, urls}) => {
					const input = page.locator('[data-testid="profiles-main-input"]')
					const pasteButton = page.locator('[data-testid="url-paste"]')
					const link = urls.video(FIXTURE_VIDEO_IDS[0])
					await page.bringToFront()

					// The watcher fills the field once; clearing it leaves the
					// same link in the clipboard, which the watcher never offers again.
					await writeClipboard(app, link)
					await expect(input).toHaveValue(link, {timeout: 5_000})
					await page.locator('[data-testid="url-clear"]').click()
					await expect(input).toHaveValue('')
					await pasteButton.click()
					await expect(input).toHaveValue(link)

					// A link inside other text still pastes on an explicit click.
					await page.locator('[data-testid="url-clear"]').click()
					await writeClipboard(app, `watch this ${link} later`)
					await pasteButton.click()
					await expect(input).toHaveValue(link)

					await page.locator('[data-testid="url-clear"]').click()
					await writeClipboard(app, 'nothing to download here')
					await pasteButton.click()
					await expect(page.locator('[data-sonner-toast]', {hasText: 'No link in the clipboard'})).toBeVisible()
					await expect(input).toHaveValue('')

					const bulkRaw = [FIXTURE_VIDEO_IDS[1], FIXTURE_VIDEO_IDS[2]].map(urls.video).join('\n')
					await writeClipboard(app, bulkRaw)
					await pasteButton.click()
					// A batch is lines in the deck's own field; no dialog opens.
					await expect(input).toHaveValue(bulkRaw)
					await expect(page.locator('[data-testid="deck-mode-batch"]')).toHaveAttribute('aria-pressed', 'true')
				}
			)
		})
	)
})
