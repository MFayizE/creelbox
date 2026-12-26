import {expect, test} from '@playwright/test'
import type {Page} from '@playwright/test'

const BASE_URL = process.env.SCENARIO_BASE_URL ?? ''

async function openScenario(page: Page, scenario: string): Promise<void> {
	await page.goto(`${BASE_URL}/?scenario=${scenario}`)
	await page.waitForSelector('[data-testid="app-root"]')
}

async function openWithParams(page: Page, params: string): Promise<void> {
	await page.goto(`${BASE_URL}/?${params}`)
	await page.waitForSelector('[data-testid="app-root"]')
}

async function waitForSplashToLeave(page: Page): Promise<void> {
	await page.waitForSelector('[data-testid="splash-overlay"]', {state: 'detached', timeout: 6_000}).catch(() => undefined)
}

async function waitForPlaylist(page: Page): Promise<void> {
	await page.waitForSelector('[data-testid="step-playlist-items"]', {timeout: 6_000})
}

async function waitForPlaylistProfiles(page: Page): Promise<void> {
	await page.waitForSelector('[data-testid="step-playlist-profiles"]', {timeout: 6_000})
}

// The wizard sits on the glass stage; its footer is the stage's bottom bar. It
// spans the stage edge to edge, and its bottom rests on whichever comes first:
// the stage's own bottom edge, or the scrollport bottom while the step scrolls.
async function expectWizardFooterFlush(page: Page): Promise<void> {
	const readDeltas = async (): Promise<{bottom: number; left: number; right: number; clipped: number}> =>
		page.evaluate(() => {
			const footer = document.querySelector<HTMLElement>('.wizard-footer-surface')
			const stage = document.querySelector<HTMLElement>('[data-wizard-stage]')
			const scrollport = document.querySelector<HTMLElement>('[data-testid="wizard-scrollport"]')
			if (!footer || !stage || !scrollport) throw new Error('Expected wizard footer, stage, and scrollport')
			const f = footer.getBoundingClientRect()
			const st = stage.getBoundingClientRect()
			const sp = scrollport.getBoundingClientRect()
			return {bottom: Math.abs(f.bottom - Math.min(st.bottom, sp.bottom)), left: Math.abs(f.left - st.left), right: Math.abs(f.right - st.right), clipped: Math.max(0, f.bottom - sp.bottom, sp.top - f.top)}
		})

	await expect.poll(async () => (await readDeltas()).bottom).toBeLessThanOrEqual(1)
	await expect.poll(async () => (await readDeltas()).left).toBeLessThanOrEqual(1)
	await expect.poll(async () => (await readDeltas()).right).toBeLessThanOrEqual(1)
	await expect.poll(async () => (await readDeltas()).clipped).toBeLessThanOrEqual(1)
}

test('scenario gallery is available in browser-mock mode', async ({page}) => {
	await openScenario(page, 'default')

	await expect(page.getByTestId('scenario-gallery')).toBeVisible()
	await expect(page.getByTestId('splash-overlay')).toHaveCount(0)
	await page.getByTestId('scenario-gallery-toggle').click()
	await expect(page.getByTestId('scenario-button-queue-active')).toBeVisible()
	await expect(page.getByTestId('scenario-button-playlist-loading')).toBeVisible()
	await expect(page.getByTestId('scenario-button-playlist-multi-profile')).toBeVisible()
	await expect(page.getByTestId('scenario-button-playlist-multi-profile-scale')).toBeVisible()
})

test('a gallery action that clears scenario state preserves environment knobs', async ({page}) => {
	await openWithParams(page, 'theme=light&locale=uk&platform=darwin&scenario=queue-active&playlist=101&mockStep=confirm')

	await page.getByTestId('scenario-gallery-toggle').click()
	await page.getByTestId('scenario-boot-splash').click()
	await page.waitForURL(/scenario=boot-splash/)

	const url = new URL(page.url())
	expect(url.searchParams.get('scenario')).toBe('boot-splash')
	expect(url.searchParams.get('theme')).toBe('light')
	expect(url.searchParams.get('locale')).toBe('uk')
	expect(url.searchParams.get('platform')).toBe('darwin')
	expect(url.searchParams.get('playlist')).toBeNull()
	expect(url.searchParams.get('mockStep')).toBeNull()
})

test('startup launch modes keep the browser-mock splash available', async ({page}) => {
	await openWithParams(page, 'mockLaunch=cold-loading')

	await expect(page.getByTestId('splash-overlay')).toBeVisible()
})

test('playlist cap alert follows ?playlist=n param counts', async ({page}) => {
	await openWithParams(page, 'playlist=99')
	await waitForPlaylist(page)
	await expect(page.getByTestId('playlist-probe-limit-alert')).not.toBeVisible()

	await openWithParams(page, 'playlist=100')
	await waitForPlaylist(page)
	await expect(page.getByTestId('playlist-probe-limit-alert')).not.toBeVisible()

	await openWithParams(page, 'playlist=101')
	await waitForPlaylist(page)
	await expect(page.getByTestId('playlist-probe-limit-alert')).toBeVisible()
})

test('playlist count presets in gallery navigate to ?playlist=n', async ({page}) => {
	await openScenario(page, 'default')
	await page.getByTestId('scenario-gallery-toggle').click()
	await expect(page.getByTestId('playlist-preset-101')).toBeVisible()
})

test('screen preset scenarios land on their natural screens', async ({page}) => {
	await openScenario(page, 'single-normal')
	await expect(page.getByTestId('step-formats')).toBeVisible({timeout: 6_000})

	await openScenario(page, 'playlist-normal')
	await expect(page.getByTestId('step-playlist-items')).toBeVisible({timeout: 6_000})
})

test('audio track quality scenarios render quality bars, languages and channel layouts', async ({page}) => {
	// The channel layout rides in the details cell behind its codec ("E-AC-3 · 5.1"),
	// so it is the tail of that cell rather than a cell of its own.
	const surroundDetail = /\u00b7 5\.1$/
	// The quality bars are decoration in a cell of their own; the row's radio is
	// what speaks the grade, so the row is what ties the two together.
	const trackWith = (quality: string) =>
		page
			.getByRole('row')
			.filter({has: page.getByTestId(`audio-quality-${quality}`)})
			.getByRole('radio')
			.first()

	await openScenario(page, 'probe-audio-multilingual')
	await expect(page.getByTestId('step-formats')).toBeVisible({timeout: 6_000})
	// One language at a time, named in the UI language and picked from a list that says how many there are.
	await expect(page.getByTestId('audio-language')).toContainText('English · Original')
	await expect(page.getByText(/^\d+ languages$/)).toBeVisible()
	await expect(trackWith('medium')).toHaveAttribute('aria-label', /Medium quality/)
	await expect(page.getByRole('radio', {name: /^Spanish/})).toHaveCount(0)
	await page.getByTestId('audio-language').click()
	await page.getByRole('option', {name: 'Spanish', exact: true}).click()
	await expect(page.getByTestId('audio-quality-low').first()).toBeVisible()
	await expect(page.getByRole('radio', {name: /^English/})).toHaveCount(0)

	await openScenario(page, 'probe-audio-surround')
	await expect(page.getByTestId('step-formats')).toBeVisible({timeout: 6_000})
	await expect(page.getByText(surroundDetail).first()).toBeVisible()
	await expect(trackWith('high')).toHaveAttribute('aria-label', /High quality/)

	await openScenario(page, 'probe-audio-stereo')
	await expect(page.getByTestId('step-formats')).toBeVisible({timeout: 6_000})
	await expect(page.getByTestId('audio-language')).toHaveCount(0)
	await expect(page.getByText(surroundDetail)).toHaveCount(0)
	await expect(page.getByTestId('audio-quality-low').first()).toBeVisible()
})

// A single video's last step is Review; a playlist's is Confirm.
test('mockStep opens screen presets directly to their last step', async ({page}) => {
	await openWithParams(page, 'scenario=single-normal&mockStep=confirm')
	await expect(page.getByTestId('step-confirm')).toBeVisible({timeout: 6_000})

	await openWithParams(page, 'scenario=playlist-normal&mockStep=confirm')
	await expect(page.getByTestId('step-confirm')).toBeVisible({timeout: 6_000})
})

test('screen preset scenarios expose the screen picker', async ({page}) => {
	await openScenario(page, 'single-normal')
	await page.getByTestId('scenario-gallery-toggle').click()
	await expect(page.getByTestId('scenario-button-single-normal')).toBeVisible()
	await expect(page.getByTestId('scenario-button-playlist-normal')).toBeVisible()
	await expect(page.getByTestId('scenario-button-playlist-scope-empty-reload')).toBeVisible()
	await expect(page.getByTestId('scenario-button-bulk-stress')).toBeVisible()
	await expect(page.getByTestId('mock-step-select')).toBeVisible()
})

test('profile scenarios render their seeded browser-mock states', async ({page}) => {
	await openScenario(page, 'profiles-home-empty')
	await expect(page.getByTestId('download-profiles-home')).toBeVisible()
	await expect(page.getByTestId('profiles-active-profile-card')).toContainText('Balanced')

	await openScenario(page, 'profiles-home-clipboard-single')
	await expect(page.getByTestId('profiles-main-input')).toHaveValue('https://www.youtube.com/watch?v=dQw4w9WgXcQ')

	await openScenario(page, 'profiles-split-menu')
	// The deck opens its picker from the dock rather than on load.
	await page.getByTestId('profiles-active-profile-trigger').click()
	await expect(page.getByTestId('profiles-profile-menu')).toBeVisible()

	await openScenario(page, 'profiles-editor')
	await expect(page.getByTestId('profiles-editor-dialog')).toBeVisible()

	await openScenario(page, 'profiles-bulk')
	await expect(page.getByTestId('deck-mode-batch')).toHaveAttribute('aria-pressed', 'true')

	// Settings opens at the global hotkey, which another app owns.
	await openScenario(page, 'hotkey-conflict')
	await expect(page.getByTestId('profiles-settings-hotkey-conflict')).toBeVisible()

	// A quick download's failure lands on its row in Downloads, with the guidance.
	await openWithParams(page, 'probeError=botBlock&probeErrorTarget=quick-download')
	await page.getByTestId('home-tab-queue').click()
	const failed = page.locator('[data-testid^="queue-attention-"]').first()
	await expect(failed.getByTestId('quick-download-feedback')).toBeVisible()
	await expect(failed.getByTestId('quick-download-retry')).toBeVisible()
	await expect(failed.getByTestId('quick-download-cookies-settings')).toBeVisible()
	await expect(failed.getByTestId('bot-wall-notice')).toContainText('Probe was limited')
	// P2-R51: cookies off with the Explore tab on, so the row leads with Explore.
	await expect(failed.getByTestId('cookies-error-alert')).toHaveAttribute('data-variant', 'explore-offer')
	await expect(failed.getByRole('button', {name: 'Sign in with Explore'})).toBeVisible()
})

test('playlist scope empty reload scenario stays on playlist with inline error', async ({page}) => {
	await openScenario(page, 'playlist-scope-empty-reload')
	await waitForPlaylist(page)

	await page.getByTestId('playlist-scope-change').click()
	await page.getByText('Range', {exact: true}).click()
	await page.getByTestId('playlist-scope-range-from').fill('900')
	await page.getByTestId('playlist-scope-range-to').fill('950')
	await page.getByTestId('playlist-scope-apply').click()

	await expect(page.getByTestId('playlist-scope-apply')).toHaveText('Reloading...')
	await expect(page.getByTestId('playlist-scope-error')).toContainText('No videos matched that playlist scope')
	await expect(page.getByTestId('step-playlist-items')).toBeVisible()
})

test('probe error dropdown shows all error kinds', async ({page}) => {
	await openScenario(page, 'default')
	await page.getByTestId('scenario-gallery-toggle').click()
	await expect(page.getByTestId('probe-error-kind-select')).toBeVisible()
	await expect(page.getByTestId('probe-error-target-select')).toBeVisible()
})

test('update scenarios render channel-specific actions', async ({page}) => {
	await openScenario(page, 'update-homebrew')
	await expect(page.getByTestId('update-command')).toHaveText('brew upgrade --cask MFayizE/creelbox/creelbox')

	await openScenario(page, 'update-scoop')
	await expect(page.getByTestId('update-command')).toHaveText('scoop update creelbox')

	await openScenario(page, 'update-portable')
	await expect(page.getByTestId('update-banner').getByRole('button', {name: 'Download'})).toBeVisible()
})

test('queue scenarios hydrate manager states', async ({page}) => {
	for (const [scenario, status] of [
		['queue-active', 'running'],
		['queue-mixed-selection', 'running'],
		['queue-errors', 'error'],
		['queue-artifacts', 'done']
	] as const) {
		await openScenario(page, scenario)
		await page.getByTestId('home-tab-queue').click()
		await expect(page.getByTestId('queue-manager-tab')).toBeVisible()
		await expect(page.locator('[data-testid^="queue-manager-row-"]').first()).toHaveAttribute('data-status', status)
	}
})

test('queue attention scenario shows the rows that need the user and the badge counting them', async ({page}) => {
	await openScenario(page, 'queue-attention')
	await page.getByTestId('home-tab-queue').click()
	await expect(page.getByTestId('downloads-attention-badge')).toHaveText('2')
	await expect(page.getByTestId('queue-manager-row-qa-preparing')).toHaveAttribute('data-status', 'probing')
	await expect(page.getByTestId('queue-attention-qa-failed').getByRole('button', {name: 'Sign in in Explore'})).toBeVisible()
	await expect(page.getByTestId('queue-attention-qa-capped').getByTestId('queue-choice-all')).toBeVisible()
})

test('playlist loading scaffold scenario is available for visual review', async ({page}) => {
	await openScenario(page, 'playlist-loading')
	await waitForPlaylist(page)

	await expect(page.getByTestId('scenario-gallery-toggle')).toContainText('Playlist loading scaffold')
	await expect(page.getByTestId('playlist-probe-loading')).toContainText('Fetching playlist')
	await expect(page.getByTestId('playlist-probe-loading')).toContainText('Scanning channel pages')
	await expect(page.getByTestId('playlist-probe-progress-count')).toHaveText('33 pages found')
	await expect(page.getByRole('button', {name: 'Select all'})).toBeDisabled()
	await expect(page.getByRole('button', {name: 'Select none'})).toBeDisabled()
	await expect(page.getByRole('button', {name: 'Apply range'})).toBeDisabled()
	await expect(page.getByTestId('playlist-probe-loading-list')).toBeVisible()
	await expect(page.getByTestId('playlist-probe-skeleton-row')).toHaveCount(10)
})

test('playlist multi-profile scenario lands directly on the profiles step with mixed assignments', async ({page}) => {
	await openScenario(page, 'playlist-multi-profile')
	await waitForPlaylistProfiles(page)

	await expect(page.getByTestId('scenario-gallery-toggle')).toContainText('Playlist multi-profile')
	await expect(page.getByTestId('playlist-profile-summary')).toContainText('17')
	await expect(page.getByTestId('filter-profile-all')).toBeVisible()
	await expect(page.getByTestId('filter-profile-balanced')).toBeVisible()
	await expect(page.getByTestId('filter-profile-audio-only')).toBeVisible()
	await expect(page.getByTestId('filter-profile-hd-1080')).toBeVisible()
	await expect(page.getByTestId('profile-cell-mock2')).toContainText('Audio only')
	await expect(page.getByTestId('profile-cell-mock1')).toContainText('Balanced')
})

test('playlist multi-profile scale scenario renders 500 items for scroll and virtualization review', async ({page}) => {
	await openScenario(page, 'playlist-multi-profile-scale')
	await waitForPlaylistProfiles(page)

	await expect(page.getByTestId('playlist-profile-summary')).toContainText('500')
	await expect(page.getByTestId('filter-profile-audio-only')).toBeVisible()
	await expect(page.getByTestId('filter-profile-hd-1080')).toBeVisible()
})

test('wizard footer stays the bottom bar of the glass stage across wizard screens', async ({page}) => {
	for (const viewport of [
		{width: 390, height: 844},
		{width: 882, height: 834}
	]) {
		await page.setViewportSize(viewport)

		await openScenario(page, 'playlist-loading')
		await waitForPlaylist(page)
		await expect(page.getByTestId('playlist-probe-loading')).toBeVisible()
		await expectWizardFooterFlush(page)

		await openScenario(page, 'playlist-normal')
		await waitForPlaylist(page)
		await expectWizardFooterFlush(page)

		await openWithParams(page, 'scenario=playlist-normal&mockStep=options')
		await expect(page.getByTestId('step-options')).toBeVisible({timeout: 6_000})
		await expectWizardFooterFlush(page)
	}
})

test('screenshots - playlist cap alert across viewports', async ({page}) => {
	for (const viewport of [
		{width: 390, height: 844},
		{width: 768, height: 900},
		{width: 1200, height: 900}
	]) {
		await page.setViewportSize(viewport)
		await openWithParams(page, 'playlist=101')
		await waitForPlaylist(page)
		await waitForSplashToLeave(page)
		await page.screenshot({path: `tests/browser/screenshots/scenario-playlist-over-limit-${viewport.width}.png`, fullPage: false})
	}
})

test('screenshots - bulk stress workbench state across viewports', async ({page}) => {
	for (const viewport of [
		{width: 390, height: 844},
		{width: 768, height: 900},
		{width: 1200, height: 900}
	]) {
		await page.setViewportSize(viewport)
		await openScenario(page, 'bulk-stress')
		await expect(page.getByTestId('step-playlist-items')).toBeVisible({timeout: 6_000})
		await expect(page.getByTestId('bulk-metadata-status')).toContainText('/50')
		await expect(page.locator('[data-testid^="playlist-item-row-"][data-index="0"]')).toBeVisible()
		await expect(page.getByText('Fetching details').first()).toBeVisible()
		await expect(page.getByText('Waiting').first()).toBeVisible()
		await expect(page.getByText('Details unavailable').first()).toBeVisible()

		const scroller = page.locator('[data-testid="step-playlist-items"] .overflow-y-auto').last()
		await scroller.evaluate(element => {
			element.scrollTop = element.scrollHeight
		})
		await expect(page.locator('[data-testid^="playlist-item-row-"][data-index="49"]')).toBeVisible()

		await waitForSplashToLeave(page)
		await page.screenshot({path: `tests/browser/screenshots/scenario-bulk-stress-${viewport.width}.png`, fullPage: false})
	}
})

test('screenshots - bulk URL dialog huge input keeps chrome visible', async ({page}) => {
	for (const viewport of [
		{width: 390, height: 844},
		{width: 1020, height: 859}
	]) {
		await page.setViewportSize(viewport)
		await openScenario(page, 'profiles-bulk-huge-input')
		await expect(page.getByTestId('profiles-main-input')).toHaveValue(/vite v8\.0\.16 building ssr environment for development/, {timeout: 6_000})

		// A paste far longer than the pane must scroll inside the composer
		// rather than push the deck's own controls off the screen.
		const metrics = await page.evaluate(() => {
			const bounds = (selector: string) => {
				const element = document.querySelector<HTMLElement>(selector)
				if (!element) throw new Error(`Missing ${selector}`)
				const rect = element.getBoundingClientRect()
				return {bottom: rect.bottom, clientHeight: element.clientHeight, overflowY: getComputedStyle(element).overflowY, scrollHeight: element.scrollHeight, top: rect.top}
			}
			return {composer: bounds('[data-testid="deck-composer"]'), textarea: bounds('[data-testid="profiles-main-input"]'), viewportHeight: window.innerHeight}
		})

		expect(metrics.composer.top).toBeGreaterThanOrEqual(0)
		expect(metrics.textarea.overflowY).toBe('auto')
		expect(metrics.textarea.scrollHeight).toBeGreaterThan(metrics.textarea.clientHeight)

		await waitForSplashToLeave(page)
		await page.screenshot({path: `tests/browser/screenshots/scenario-bulk-huge-input-${viewport.width}.png`, fullPage: false})
	}
})
