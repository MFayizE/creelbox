import {afterEach, describe, expect, it} from 'vite-plus/test'
import {FIXTURE_VIDEO_IDS, startFixtureServer, type FixtureServer} from '../e2e/fixtureHarness.js'

describe('fixtureHarness media range telemetry', () => {
	let server: FixtureServer | undefined

	afterEach(async () => {
		await server?.close()
		server = undefined
	})

	it('records status 200 with rangeStart 0 for full requests and status 206 with parsed rangeStart for Range requests', async () => {
		// Pass a deterministic buffer so the HTTP 200/206 + range telemetry contract
		// does not depend on ffmpeg being installed on unit-test CI runners.
		server = await startFixtureServer({}, {muxed: Buffer.alloc(1024, 0x41)})
		const videoId = FIXTURE_VIDEO_IDS[0]
		const url = `${server.baseUrl}/media/${videoId}/18.mp4`

		const fullRes = await fetch(url)
		await fullRes.arrayBuffer()
		expect(fullRes.status).toBe(200)

		const zeroRangeRes = await fetch(url, {headers: {Range: 'bytes=0-'}})
		await zeroRangeRes.arrayBuffer()
		expect(zeroRangeRes.status).toBe(206)

		const rangeRes = await fetch(url, {headers: {Range: 'bytes=128-'}})
		await rangeRes.arrayBuffer()
		expect(rangeRes.status).toBe(206)

		const mediaRequests = server.telemetry().requests.filter(req => req.kind === 'media' && req.videoId === videoId)
		expect(mediaRequests).toHaveLength(3)
		expect(mediaRequests[0]).toMatchObject({status: 200, rangeStart: 0})
		// yt-dlp sends Range: bytes=0- on normal initial GETs, which records 206 with rangeStart 0.
		expect(mediaRequests[1]).toMatchObject({status: 206, rangeStart: 0})
		expect(mediaRequests[2]).toMatchObject({status: 206, rangeStart: 128})
	})
})
