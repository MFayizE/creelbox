import {cleanup, render, screen} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import {QueueCards} from '@renderer/components/queue/QueueCards.js'
import {UpdateBanner} from '@renderer/components/system/UpdateBanner.js'
import {OptionCard} from '@renderer/components/shared/OptionCard.js'
import {ToggleGroup} from '@renderer/components/ui/toggle-group.js'
import {PlaylistItemRow} from '@renderer/components/wizard/PlaylistItemRow.js'
import {PinnedProfileDock} from '@renderer/components/wizard/PinnedProfileDock.js'
import {TooltipProvider} from '@renderer/components/ui/tooltip.js'
import {BUILTIN_DOWNLOAD_PROFILES} from '@shared/downloadProfiles.js'
import type {QueueItem} from '@shared/types.js'
import type {ProfilePickerOption} from '@renderer/components/wizard/profilePickerOptions.js'
import {runAxeAudit} from '../helpers/axe.js'

vi.mock('@tanstack/react-virtual', () => ({
	useVirtualizer: ({count, estimateSize}: {count: number; estimateSize: () => number}) => {
		const size = estimateSize()
		return {getTotalSize: () => count * size, getVirtualItems: () => Array.from({length: count}, (_, index) => ({key: index, index, start: index * size, end: (index + 1) * size, size, lane: 0})), measureElement: () => undefined}
	}
}))

afterEach(() => {
	cleanup()
})

function makeQueueItem(id: string): QueueItem {
	return {
		id,
		url: `https://example.com/${id}`,
		title: `Video ${id}`,
		status: 'pending',
		progressPercent: 0,
		progressDetail: null,
		lastStatus: null,
		error: null,
		addedAt: '2026-06-18T10:00:00.000Z',
		finishedAt: null,
		formatLabel: '720p',
		outputDir: '/downloads',
		artifacts: [],
		retryCount: 0,
		thumbnail: '',
		lane: 'normal',
		writeM3u: false,
		job: {kind: 'unresolved', extractor: '', extractorKey: ''}
	}
}

describe('IMP-055 lists, tables, keyboard, and ARIA semantics', () => {
	it('M-107 & M-292: PlaylistItemRow renders one checkbox named after the video and uses logical positioning', () => {
		const {container} = render(
			<PlaylistItemRow
				entry={{id: 'v1', videoId: 'v1', url: 'https://example.com/v1', title: 'First video', thumbnail: '', playlistIndex: 1}}
				virtualRow={{key: 0, index: 0, start: 0, end: 48, size: 48, lane: 0}}
				measureElement={vi.fn()}
				checked={false}
				isAlreadyDownloaded={false}
				bulkRowStatus={undefined}
				removalTargets={['v1']}
				isBulk={false}
				hasAnyThumbnail={false}
				onSelectedChange={vi.fn()}
				onRemove={vi.fn()}
			/>
		)

		const checkboxes = screen.getAllByRole('checkbox')
		expect(checkboxes).toHaveLength(1)
		expect(checkboxes[0]).toHaveAccessibleName('First video')

		const positioned = container.firstElementChild as HTMLElement
		expect(positioned.style.insetInlineStart).toBe('0px')
		expect(positioned.style.left).toBe('')
	})

	it('M-115 & M-292: QueueCards uses list/listitem semantics with logical start-0 positioning and zero axe violations', async () => {
		const {container} = render(<QueueCards items={[makeQueueItem('q1')]} selectedIds={new Set()} highlightedId={null} onSelectRow={vi.fn()} onCancelProbing={vi.fn()} emptyLabel="Empty" emptyDescription="None" />)

		expect(screen.getByRole('list')).toBeInTheDocument()
		const item = screen.getByRole('listitem')
		expect(item).not.toHaveAttribute('tabindex')
		expect(screen.queryByRole('listbox')).toBeNull()
		expect(screen.queryByRole('option')).toBeNull()

		const positioned = item.parentElement!
		expect(positioned.className).toContain('start-0')

		const results = await runAxeAudit(container)
		expect(results.violations).toEqual([])
	})

	it('M-117: PinnedProfileDock exposes a keyboard-focusable grip button as the drag activator', () => {
		const profile = BUILTIN_DOWNLOAD_PROFILES[0]
		const option: ProfilePickerOption = {ref: {kind: 'builtin', id: profile.id}, profile, origin: {kind: 'builtin', overridden: false}, hidden: false, current: true}
		render(<PinnedProfileDock pinned={[option]} waiting={0} spec={() => '720p'} onUnpin={vi.fn()} onReorder={vi.fn()} />)

		const grip = screen.getByTestId(`pinned-profile-${profile.id}-grip`)
		expect(grip.tagName).toBe('BUTTON')
		expect(grip).toHaveAttribute('aria-roledescription')
	})

	it('M-286: UpdateBanner shows the full failed update error without truncating and marks it role=alert', () => {
		render(
			<UpdateBanner info={{version: '2.0.0', currentVersion: '1.0.0', installChannel: 'direct', homebrewAvailable: false}} installing={false} installError="Signature check failed because the downloaded checksum did not match the published release manifest" onInstall={vi.fn()} onDownload={vi.fn()} onDismiss={vi.fn()} />
		)

		const msg = screen.getByTestId('update-banner-message')
		expect(msg).toHaveAttribute('role', 'alert')
		expect(msg.className).not.toContain('truncate')
	})

	it('M-287: OptionCard lets description wrap with break-words', () => {
		render(
			<TooltipProvider>
				<ToggleGroup value={['a']}>
					<OptionCard value="a" title="Choice" description="A very long explanation that must wrap cleanly across lines" meta="/very/long/output/folder/path" />
				</ToggleGroup>
			</TooltipProvider>
		)

		const desc = screen.getByText('A very long explanation that must wrap cleanly across lines')
		expect(desc.className).toContain('break-words')
	})
})
