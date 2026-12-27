import type {PlaylistEntry, ProbeResult, QueueItem} from '@shared/types.js'

// Showcase content for browser-mock (`?showcase=1`): replaces the workbench's
// "Mock …" fixture titles and remote thumbnails with neutral sample titles and
// generated artwork, so README and store screenshots look like real use without
// showing anyone's actual video art. Deterministic: the same item always gets
// the same title and artwork. Placeholder-only states stay testable because the
// workbench without the knob is unchanged.

const SAMPLE_TITLES = [
	'Tide Pools of the Outer Hebrides',
	'Slow Ferry to the Northern Isles',
	'A Year in One Hedgerow',
	'Harbour Lights, Recorded at Dusk',
	'Peat, Moss and Standing Water',
	'The Last Working Lighthouse',
	'Estuary Birds at Low Water',
	'Reed Beds in a Rising Wind',
	'Mending Nets: A Quiet Trade',
	'Kelp Forests Under Grey Sky',
	'Night Fishing off the Point',
	'Salt Marsh Through Four Seasons',
	'The River from Source to Sea',
	'Boatyard Winter Work',
	'Low Cloud Over the Firth',
	'Creel Boats at First Light',
	'Rain on the Workshop Roof'
] as const

// Creelbox's own: deep forest ink and emerald tones lifted by lime and sage accents.
// Deliberately atmospheric and cohesive so thumbnails read as calm editorial frames
// at both 36px queue-row size and full Explore card size.
const PALETTES = [
	['#061815', '#0D352B', '#185442', '#A7FF00'],
	['#071B18', '#0E3D2E', '#1C624A', '#7FD4A8'],
	['#081E1A', '#134232', '#266B47', '#D4FF7A'],
	['#061613', '#0B332C', '#14584C', '#9EE6B8'],
	['#09201B', '#174835', '#2E7245', '#BEF264'],
	['#071A17', '#103B34', '#1E6656', '#A7FF00']
] as const

// A fixture title that came from the workbench rather than a real-world name.
const FIXTURE_TITLE = /^(Mock|Scenario)\b/
// The workbench probes `https://example.com/<scenario>`; real sources show a real host.
const FIXTURE_HOST = /^https?:\/\/(www\.)?example\.com\//
// The default mock video is a 24-hour livestream; a sample title needs a normal length.
const MAX_SAMPLE_DURATION_SECONDS = 4 * 60 * 60

function hash(text: string): number {
	let value = 7
	for (const char of text) value = (Math.imul(value, 31) + char.charCodeAt(0)) >>> 0
	return value
}

export function showcaseTitle(seed: string): string {
	return SAMPLE_TITLES[hash(seed) % SAMPLE_TITLES.length]
}

function buildShowcaseScene(kind: number, value: number, palette: readonly [string, string, string, string]): string {
	const [ink, deep, mid, accent] = palette
	const glowX = 24 + (value % 52)
	const stars = Array.from({length: 7}, (_, index) => {
		const sx = 42 + (((value >> (index * 3)) * 53 + index * 67) % 396)
		const sy = 18 + (((value >> (index * 2)) * 29 + index * 37) % 108)
		const r = (index % 3) * 0.45 + 0.9
		return `<circle cx="${sx}" cy="${sy}" r="${r.toFixed(1)}" fill="${accent}" opacity="${index % 2 === 0 ? '.55' : '.28'}"/>`
	}).join('')

	switch (kind % 4) {
		case 0: {
			// Layered coastal fjord silhouettes over luminous water ripples.
			const horizon = 166 + (value % 14)
			const orbY = 66 + ((value >> 3) % 24)
			return [
				`<circle cx="${Math.round((glowX / 100) * 480)}" cy="${orbY}" r="34" fill="${accent}" opacity=".16"/>`,
				`<circle cx="${Math.round((glowX / 100) * 480)}" cy="${orbY}" r="14" fill="${accent}" opacity=".45"/>`,
				stars,
				`<path d="M0 ${horizon + 8} Q115 ${horizon - 42} 236 ${horizon - 14} T480 ${horizon - 26} L480 270 L0 270 Z" fill="${mid}" opacity=".68"/>`,
				`<path d="M0 ${horizon + 24} Q140 ${horizon - 8} 290 ${horizon + 12} T480 ${horizon + 2} L480 270 L0 270 Z" fill="${deep}" opacity=".88"/>`,
				`<path d="M0 ${horizon + 44} Q180 ${horizon + 26} 350 ${horizon + 38} T480 ${horizon + 30} L480 270 L0 270 Z" fill="${ink}" opacity=".94"/>`,
				`<path d="M90 ${horizon + 48} Q240 ${horizon + 42} 390 ${horizon + 48}" stroke="${accent}" stroke-width="1.5" stroke-linecap="round" fill="none" opacity=".32"/>`
			].join('')
		}
		case 1: {
			// Smooth auroral wave ribbons across a dark forest backdrop.
			const lift = (value % 24) - 12
			return [
				stars,
				`<path d="M-20 ${200 + lift} C110 ${110 - lift} 240 ${235 + lift} 500 ${125 - lift} L500 270 L-20 270 Z" fill="${mid}" opacity=".48"/>`,
				`<path d="M-20 ${218 - lift} C135 ${148 + lift} 300 ${245 - lift} 500 ${160 + lift} L500 270 L-20 270 Z" fill="${deep}" opacity=".76"/>`,
				`<path d="M-20 ${200 + lift} C110 ${110 - lift} 240 ${235 + lift} 500 ${125 - lift}" stroke="${accent}" stroke-width="2.2" fill="none" opacity=".58"/>`,
				`<path d="M-20 ${228 - lift} C150 ${178 + lift} 310 ${252 - lift} 500 ${192 + lift}" stroke="${accent}" stroke-width="1.2" fill="none" opacity=".26"/>`
			].join('')
		}
		case 2: {
			// Twilight ridge and soft directional beam.
			const beamX = 120 + (value % 240)
			const spread = 130 + ((value >> 3) % 70)
			return [
				stars,
				`<polygon points="${beamX},38 ${Math.max(0, beamX - spread)},270 ${Math.min(480, beamX + spread)},270" fill="${accent}" opacity=".11"/>`,
				`<circle cx="${beamX}" cy="58" r="10" fill="${accent}" opacity=".55"/>`,
				`<path d="M0 210 L118 152 L226 192 L348 134 L480 184 L480 270 L0 270 Z" fill="${mid}" opacity=".62"/>`,
				`<path d="M0 232 L148 186 L278 214 L395 174 L480 206 L480 270 L0 270 Z" fill="${ink}" opacity=".94"/>`
			].join('')
		}
		default: {
			// Studio cinema aperture rings with subtle organic contour foreground.
			const cx = 240 + ((value % 60) - 30)
			const cy = 126 + (((value >> 3) % 24) - 12)
			return [
				stars,
				`<circle cx="${cx}" cy="${cy}" r="88" stroke="${accent}" stroke-width="1.5" fill="none" opacity=".18"/>`,
				`<circle cx="${cx}" cy="${cy}" r="58" stroke="${accent}" stroke-width="1.5" fill="${mid}" fill-opacity=".22" opacity=".36"/>`,
				`<circle cx="${cx}" cy="${cy}" r="26" fill="${accent}" opacity=".16"/>`,
				`<path d="M0 218 Q160 176 310 212 T480 198 L480 270 L0 270 Z" fill="${ink}" opacity=".92"/>`
			].join('')
		}
	}
}

export function showcaseArtwork(seed: string): string {
	const value = hash(seed)
	const palette = PALETTES[value % PALETTES.length]
	const [ink, deep, , accent] = palette
	const glowX = 24 + (value % 52)
	const glowY = 20 + ((value >> 4) % 34)
	const scene = buildShowcaseScene(value, value, palette)
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270" viewBox="0 0 480 270"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${deep}"/><stop offset="1" stop-color="${ink}"/></linearGradient><radialGradient id="h" cx="${glowX}%" cy="${glowY}%" r="72%"><stop offset="0" stop-color="${accent}" stop-opacity=".26"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ink}" stop-opacity="0"/><stop offset="1" stop-color="${ink}" stop-opacity=".72"/></linearGradient></defs><rect width="480" height="270" fill="url(#g)"/><rect width="480" height="270" fill="url(#h)"/>${scene}<rect x="0" y="196" width="480" height="74" fill="url(#s)"/></svg>`
	return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function showcaseUrl(url: string, seed: string): string {
	return FIXTURE_HOST.test(url) ? `https://www.youtube.com/watch?v=${hash(seed).toString(36)}` : url
}

function title(current: string, seed: string): string {
	return FIXTURE_TITLE.test(current) ? showcaseTitle(seed) : current
}

/** The channel of the sample page in Explore, and the playlist made of its films. */
export const SHOWCASE_CHANNEL = 'Slow Travel Films'

export function showcasePlaylistTitle(current: string): string {
	return FIXTURE_TITLE.test(current) ? SHOWCASE_CHANNEL : current
}

function duration(seconds: number | undefined): number | undefined {
	return seconds !== undefined && seconds > MAX_SAMPLE_DURATION_SECONDS ? 1122 + (seconds % 600) : seconds
}

// Workbench links use real, recognisable video IDs; showcase links use neutral ones.
export function showcaseWatchUrl(url: string): string {
	return url.replace(/([?&]v=)([\w-]+)/, (_match, prefix: string, id: string) => `${prefix}${hash(id).toString(36)}`)
}

export function showcasePlaylistEntry(entry: PlaylistEntry): PlaylistEntry {
	const seed = entry.id
	return {...entry, title: title(entry.title, seed), thumbnail: showcaseArtwork(seed), duration: duration(entry.duration)}
}

export function showcaseProbe(probe: ProbeResult): ProbeResult {
	const seed = probe.webpageUrl
	const webpageUrl = showcaseUrl(probe.webpageUrl, seed)
	if (probe.kind === 'playlist') return {...probe, webpageUrl, playlistTitle: showcasePlaylistTitle(probe.playlistTitle), entries: probe.entries.map(showcasePlaylistEntry)}
	// The name of the finished file shows the id, so it has to be the one in the link.
	const videoId = probe.videoId ?? /[?&]v=([\w-]+)/.exec(webpageUrl)?.[1] ?? null
	return {...probe, webpageUrl, videoId, title: title(probe.title, seed), thumbnail: showcaseArtwork(seed), duration: duration(probe.duration)}
}

// A placeholder row (no job yet) has no artwork in the app either, so it keeps none.
export function showcaseQueueItem(item: QueueItem): QueueItem {
	const seed = item.id
	return {...item, title: title(item.title, seed), thumbnail: item.job.kind === 'unresolved' ? item.thumbnail : showcaseArtwork(seed)}
}
