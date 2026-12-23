import fs from 'node:fs'
import path from 'node:path'
import {expect, test} from '@playwright/test'
import {buildCreelboxLink} from '../../src/shared/creelboxLink.js'
import {FIXTURE_VIDEO_IDS, fixtureUrl} from './fixtureHarness.js'
import {withFixtureProductApp} from './fixtureProductE2E.js'

// Risk: an creelbox:// link is an untrusted caller. It may only put its link in
// the URL field, with Undo when it replaces something, and must never start a
// probe or queue a download.
//
// Paths: the link on the launch command line (a cold start on Windows and
// Linux), and the link on a second launch, which hands it to the running app
// through `second-instance`. macOS `open-url` needs LaunchServices and a
// packaged app, so its buffering is covered by the LinkInbox unit tests.
// Oracles: the URL field, the toast, and an empty queue.

test.describe.configure({mode: 'serial'})

function mainLog(userDataDir: string): string {
	try {
		return fs.readFileSync(path.join(userDataDir, 'logs', 'main.log'), 'utf8')
	} catch {
		return ''
	}
}

test('a link on the launch command line fills the URL field and queues nothing', async () => {
	test.setTimeout(90_000)
	const videoUrl = fixtureUrl(FIXTURE_VIDEO_IDS[0])
	await withFixtureProductApp({userDataPrefix: 'creelbox-fixture-link-launch-user-', outputPrefix: 'creelbox-fixture-link-launch-out-', launchArgs: [buildCreelboxLink(videoUrl)]}, async ({page, queue}) => {
		await expect(page.getByTestId('profiles-main-input')).toHaveValue(videoUrl, {timeout: 10_000})
		await expect(page.getByTestId('step-formats')).toHaveCount(0)
		await queue.open()
		await expect(page.getByTestId('queue-title')).toHaveCount(0)
	})
})

test('a second launch hands its link to the running app, which offers it over what is typed', async () => {
	test.setTimeout(120_000)
	await withFixtureProductApp({userDataPrefix: 'creelbox-fixture-link-second-user-', outputPrefix: 'creelbox-fixture-link-second-out-'}, async ({page, urls, queue, userDataDir, launchSecondInstance}) => {
		const input = page.getByTestId('profiles-main-input')
		// A fixture link, not example.com: the deck looks at whatever the field
		// holds, and that look must stay inside the fixture server.
		const typed = urls.video(FIXTURE_VIDEO_IDS[1])
		await input.fill(typed)
		const videoUrl = urls.video(FIXTURE_VIDEO_IDS[0])

		const second = await launchSecondInstance([buildCreelboxLink(videoUrl)])
		expect(second.exitCode).toBe(0)

		// The deck shows what arrived and waits: the field keeps what was typed
		// until the offer is taken.
		await expect(page.getByTestId('deck-clipboard-url')).toHaveText(videoUrl, {timeout: 10_000})
		await expect(input).toHaveValue(typed)
		await page.getByTestId('deck-clipboard-use').click()
		await expect(input).toHaveValue(videoUrl)
		await input.fill(typed)

		// A malformed link is dropped with a log line, and the field keeps what the user typed.
		const rejected = await launchSecondInstance([`creelbox://open?url=${encodeURIComponent(videoUrl)}&folder=%2Ftmp`])
		expect(rejected.exitCode).toBe(0)
		await expect.poll(() => mainLog(userDataDir).match(/creelbox link ignored.*wrongParams/g)?.length ?? 0, {timeout: 10_000}).toBe(1)
		await expect(input).toHaveValue(typed)

		await expect(page.getByTestId('step-formats')).toHaveCount(0)
		await queue.open()
		await expect(page.getByTestId('queue-title')).toHaveCount(0)
	})
})
