import {BTBN_PINNED_RELEASE_TAG, BTBN_RELEASE_BRANCH, nonBlank} from './btbnResolver.js'

// Martin Riedl's macOS builds: one pinned release build per arch, two ZIPs
// each. Scraping the index for the newest snapshot gave every build whatever
// upstream published that day (a June nightly segfaulted on MP4 merges, and
// amd64 snapshots stopped updating), so the approved build and its SHA-256s
// are pinned here. Bump together with the FFmpeg package pins.
const MARTIN_RIEDL_PINS = {
	arm64: {path: '/download/macos/arm64/1795207104_9.1/', ffmpegSha: '1f66e9a690a7f1c9e60b012379f8869c11818d1797f45b21dbb2f2564ba61ae1', ffprobeSha: '6ef2df5f575042923a28537ab37adf936f28bf3e7b85de23a1447ed447ec1dbd'},
	x64: {path: '/download/macos/amd64/1795212433_9.1/', ffmpegSha: '35b3d82cccc2c1d644d49d15f5e57eb913a08ef68f798042c90eecec62c51f1e', ffprobeSha: '41ca7b7cba7992e33f1da3f1bf54db8ec103a4d387b1bfac3162062e8b1074ad'}
} as const

type PinPlatform = 'win32' | 'darwin' | 'linux'
type PinArch = 'x64' | 'arm64'

// Names the upstream build a dev payload in build/embedded/ was fetched from.
// fetch-embedded.sh records it next to the binaries, and the payload check
// refetches when the record and the current pin differ, so a pin bump reaches
// existing checkouts instead of only fresh ones. Computed offline: the BtbN
// asset name needs the GitHub API, the tag and branch do not.
export function embeddedPinFor(platform: PinPlatform, arch: PinArch, env: NodeJS.ProcessEnv = process.env): string {
	if (platform === 'darwin') {
		const pin = MARTIN_RIEDL_PINS[arch]
		return `martin-riedl ${pin.path} ffmpeg=${pin.ffmpegSha} ffprobe=${pin.ffprobeSha}`
	}
	// Same override the resolver honours, so the record names what was fetched.
	const tag = nonBlank(env.BTBN_RELEASE_TAG) ?? BTBN_PINNED_RELEASE_TAG
	return `btbn ${tag} release/${BTBN_RELEASE_BRANCH}`
}

// The Martin Riedl pin as shell assignments for fetch-embedded.sh to source.
export function martinRiedlShellEnv(arch: PinArch): string {
	const pin = MARTIN_RIEDL_PINS[arch]
	return [`MARTIN_RIEDL_PATH='${pin.path}'`, `MARTIN_RIEDL_FFMPEG_SHA='${pin.ffmpegSha}'`, `MARTIN_RIEDL_FFPROBE_SHA='${pin.ffprobeSha}'`].join('\n') + '\n'
}
