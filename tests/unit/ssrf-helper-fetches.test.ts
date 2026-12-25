// @vitest-environment node
import {describe, expect, it} from 'vite-plus/test'
import {createHeadLengthFetcher} from '@main/services/formatSizeLookup.js'
import {createVhxTitleFetcher} from '@main/services/vhxTitleRecovery.js'

describe('SSRF protection for helper fetches (M-213)', () => {
	it('refuses private/loopback/link-local hostnames, credentials, and non-http schemes in formatSizeLookup', async () => {
		const fetchHead = createHeadLengthFetcher(() => {
			throw new Error('must never resolve or connect')
		})
		const signal = AbortSignal.timeout(2_000)
		await expect(fetchHead('http://127.0.0.1:8080/video.mp4', {}, signal)).resolves.toBeNull()
		await expect(fetchHead('http://localhost/video.mp4', {}, signal)).resolves.toBeNull()
		await expect(fetchHead('http://169.254.169.254/latest/meta-data', {}, signal)).resolves.toBeNull()
		await expect(fetchHead('http://user:pass@cdn.example.com/video.mp4', {}, signal)).resolves.toBeNull()
		await expect(fetchHead('file:///etc/passwd', {}, signal)).resolves.toBeNull()
	})

	it('refuses a public hostname that resolves to a private IP via checkedLookup in both helpers', async () => {
		const privateResolver = (_host: string, _opts: {all: true}, back: (err: Error | null, answers: Array<{address: string; family: number}>) => void): void => {
			back(null, [{address: '127.0.0.1', family: 4}])
		}
		const fetchHead = createHeadLengthFetcher(privateResolver)
		const fetchVhx = createVhxTitleFetcher(privateResolver)
		const signal = AbortSignal.timeout(2_000)

		await expect(fetchHead('https://public-rebind.example.com/video.mp4', {}, signal)).resolves.toBeNull()
		await expect(fetchVhx('https://public-rebind.example.com/page', signal)).resolves.toBeNull()
	})
})
