import {afterEach, describe, expect, it} from 'vite-plus/test'
import {startFixtureServer, type FixtureServer} from '../e2e/fixtureHarness.js'

let server: FixtureServer | null = null

afterEach(async () => {
	if (server) {
		await server.close()
		server = null
	}
})

describe('fixtureHarness segmented & SponsorBlock routes (M-148 / TEST-017)', () => {
	it('serves an HLS manifest and segments for segmentedIds and records telemetry', async () => {
		server = await startFixtureServer({segmentedIds: ['ARXSEG00001']})

		const missing = await fetch(`${server.baseUrl}/segments/OTHER000001/manifest.m3u8`)
		expect(missing.status).toBe(404)

		const manifestRes = await fetch(`${server.baseUrl}/segments/ARXSEG00001/manifest.m3u8`)
		expect(manifestRes.status).toBe(200)
		expect(manifestRes.headers.get('content-type')).toContain('mpegurl')
		const manifest = await manifestRes.text()
		expect(manifest).toContain('#EXTM3U')
		expect(manifest).toContain('seg-0.ts')
		expect(manifest).toContain('seg-1.ts')
		expect(manifest).toContain('seg-2.ts')
		expect(manifest).toContain('#EXT-X-ENDLIST')

		const segRes = await fetch(`${server.baseUrl}/segments/ARXSEG00001/seg-1.ts`)
		expect(segRes.status).toBe(200)
		expect((await segRes.arrayBuffer()).byteLength).toBeGreaterThan(0)

		const telemetry = server.telemetry().requests
		expect(telemetry.some(r => r.kind === 'segment' && r.videoId === 'ARXSEG00001' && r.segment === 'manifest.m3u8' && r.status === 200)).toBe(true)
		expect(telemetry.some(r => r.kind === 'segment' && r.videoId === 'ARXSEG00001' && r.segment === 'seg-1.ts' && r.status === 200)).toBe(true)
	})

	it('serves SponsorBlock skip segments JSON for sponsorblockIds and records telemetry', async () => {
		server = await startFixtureServer({sponsorblockIds: ['ARXSB000001']})

		const missing = await fetch(`${server.baseUrl}/sponsorblock/OTHER000001/segments.json`)
		expect(missing.status).toBe(404)

		const res = await fetch(`${server.baseUrl}/sponsorblock/ARXSB000001/segments.json`)
		expect(res.status).toBe(200)
		expect(res.headers.get('content-type')).toContain('application/json')
		const payload = (await res.json()) as {category: string; segment: [number, number]; actionType: string}[]
		expect(Array.isArray(payload)).toBe(true)
		expect(payload.length).toBeGreaterThan(0)
		expect(payload[0]).toMatchObject({category: 'sponsor', actionType: 'skip'})
		expect(payload[0].segment[1]).toBeGreaterThan(payload[0].segment[0])

		const telemetry = server.telemetry().requests
		expect(telemetry.some(r => r.kind === 'sponsorblock' && r.videoId === 'ARXSB000001' && r.status === 200)).toBe(true)
	})
})
