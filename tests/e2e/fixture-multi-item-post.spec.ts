import path from 'node:path'
import {expect, test, type Page} from '@playwright/test'
import {FIXTURE_PLAYLIST_VIDEO_IDS} from './fixtureHarness.js'
import {readPersistedQueue, withFixtureProductApp} from './fixtureProductE2E.js'

// Multi-item post risk group: a post (an Instagram carousel) is one link that
// holds several videos, and every one of them carries the post's own URL. The
// queue used to tell rows apart by URL alone, so All kept one row, and that
// row's download fetched the whole post.
//
// Fixtures: the fixture extractor serves the fixture playlist's videos as the
// items of one post, whole and under one title, as Instagram does.
// Oracles: one row per item, each saved in the queue with its own id and
// position; exactly one file per item on disk, named by the item's id.

function rows(page: Page) {
	return page.locator('[data-testid^="queue-manager-row-"]')
}

async function quickDownload(page: Page, url: string): Promise<void> {
	await page.locator('[data-testid="profiles-main-input"]').fill(url)
	await page.locator('[data-testid="profiles-quick-download"]').click()
}

// Actions: Quick Download the post, then All on its needs-choice row.
// Milestones: the needs-choice row; one done row per item.
test('All on a post downloads every item once, each as its own row', async () => {
	test.setTimeout(200_000)
	const count = FIXTURE_PLAYLIST_VIDEO_IDS.length

	await withFixtureProductApp({userDataPrefix: 'creelbox-fixture-post-user-', outputPrefix: 'creelbox-fixture-post-out-'}, async ({page, urls, files, queue, userDataDir}) => {
		await quickDownload(page, urls.post())
		await queue.open()
		await expect(rows(page).first()).toHaveAttribute('data-status', 'needs-choice', {timeout: 60_000})
		await page.getByTestId('queue-choice').getByRole('button', {name: 'All videos'}).click()

		await expect(rows(page)).toHaveCount(count, {timeout: 60_000})
		await expect(page.locator('[data-testid^="queue-manager-row-"][data-status="done"]')).toHaveCount(count, {timeout: 150_000})
		const saved = files.mediaFiles('mp4').map(file => path.basename(file))
		expect(saved.toSorted()).toEqual(FIXTURE_PLAYLIST_VIDEO_IDS.map(id => `Video by fixture [${id}].mp4`).toSorted())
		await expect.poll(() => readPersistedQueue(userDataDir).map(item => item.sourceItem), {timeout: 10_000}).toEqual(FIXTURE_PLAYLIST_VIDEO_IDS.map((id, index) => ({index: index + 1, id})))
	})
})
