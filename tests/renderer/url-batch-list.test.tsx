import {cleanup, render, screen} from '@testing-library/react'
import {afterEach, describe, expect, it, vi} from 'vite-plus/test'
import {buildBulkUrlPreview} from '@renderer/components/wizard/bulkUrlPreview.js'
import {UrlBatchList} from '@renderer/components/wizard/UrlBatchList.js'
import {setupUser} from '../helpers/userEvent.js'

afterEach(() => {
	cleanup()
})

describe('UrlBatchList skipped-link count (M-219 / FUNC-041)', () => {
	it('displays the count of skipped non-media and invalid links alongside accepted rows', () => {
		const preview = buildBulkUrlPreview(['https://www.youtube.com/watch?v=abc123', 'https://cdn.example.com/poster.png', 'https://example.com/manual.pdf'].join('\n'))
		render(<UrlBatchList preview={preview} onRemove={vi.fn()} />)

		expect(screen.getByTestId('deck-batch-skipped').textContent).toContain('2')
	})

	it('hides the skipped badge when no links were filtered out', () => {
		const preview = buildBulkUrlPreview('https://www.youtube.com/watch?v=abc123\nhttps://vimeo.com/123')
		render(<UrlBatchList preview={preview} onRemove={vi.fn()} />)

		expect(screen.queryByTestId('deck-batch-skipped')).toBeNull()
	})

	it('announces the batch summary as a polite status region and fires onRemove via real click (M-109, M-220)', async () => {
		const user = setupUser()
		const onRemove = vi.fn()
		const preview = buildBulkUrlPreview('https://vimeo.com/1, https://vimeo.com/2')
		render(<UrlBatchList preview={preview} onRemove={onRemove} />)

		expect(screen.getByTestId('deck-batch-summary')).toHaveAttribute('role', 'status')
		await user.click(screen.getByTestId('deck-batch-remove-https://vimeo.com/1'))
		expect(onRemove).toHaveBeenCalledWith('https://vimeo.com/1')
	})
})
