import type {RuntimeBinaryIndex} from '@shared/types.js'
import {FFMPEG_PACKAGE_PINS} from './FfmpegPackagePins.js'
import {YT_DLP_PIN} from './YtDlpPin.js'

const YT_DLP_VERSION = YT_DLP_PIN.version
const YT_DLP_RELEASE = YT_DLP_PIN.releaseUrl

export const BUNDLED_RUNTIME_BINARY_INDEX: RuntimeBinaryIndex = {
	schemaVersion: 2,
	generatedAt: '2026-12-13T00:00:00.000Z',
	entries: [
		{
			id: 'yt-dlp',
			channel: 'stable',
			provider: 'github',
			version: YT_DLP_VERSION,
			platform: 'win32',
			arch: 'x64',
			url: `${YT_DLP_RELEASE}/${YT_DLP_PIN.assets.win32.file}`,
			mirrors: [],
			size: YT_DLP_PIN.assets.win32.size,
			sha256: YT_DLP_PIN.assets.win32.sha256,
			format: 'raw',
			executablePath: YT_DLP_PIN.assets.win32.file
		},
		{
			id: 'yt-dlp',
			channel: 'stable',
			provider: 'github',
			version: YT_DLP_VERSION,
			platform: 'win32',
			arch: 'arm64',
			url: `${YT_DLP_RELEASE}/${YT_DLP_PIN.assets.win32.file}`,
			mirrors: [],
			size: YT_DLP_PIN.assets.win32.size,
			sha256: YT_DLP_PIN.assets.win32.sha256,
			format: 'raw',
			executablePath: YT_DLP_PIN.assets.win32.file
		},
		{id: 'yt-dlp', channel: 'stable', provider: 'github', version: YT_DLP_VERSION, platform: 'darwin', arch: 'x64', url: `${YT_DLP_RELEASE}/${YT_DLP_PIN.assets.darwin.file}`, mirrors: [], size: YT_DLP_PIN.assets.darwin.size, sha256: YT_DLP_PIN.assets.darwin.sha256, format: 'raw', executablePath: 'yt-dlp'},
		{id: 'yt-dlp', channel: 'stable', provider: 'github', version: YT_DLP_VERSION, platform: 'darwin', arch: 'arm64', url: `${YT_DLP_RELEASE}/${YT_DLP_PIN.assets.darwin.file}`, mirrors: [], size: YT_DLP_PIN.assets.darwin.size, sha256: YT_DLP_PIN.assets.darwin.sha256, format: 'raw', executablePath: 'yt-dlp'},
		{id: 'yt-dlp', channel: 'stable', provider: 'github', version: YT_DLP_VERSION, platform: 'linux', arch: 'x64', url: `${YT_DLP_RELEASE}/${YT_DLP_PIN.assets.linuxX64.file}`, mirrors: [], size: YT_DLP_PIN.assets.linuxX64.size, sha256: YT_DLP_PIN.assets.linuxX64.sha256, format: 'raw', executablePath: 'yt-dlp'},
		{id: 'yt-dlp', channel: 'stable', provider: 'github', version: YT_DLP_VERSION, platform: 'linux', arch: 'arm64', url: `${YT_DLP_RELEASE}/${YT_DLP_PIN.assets.linuxArm64.file}`, mirrors: [], size: YT_DLP_PIN.assets.linuxArm64.size, sha256: YT_DLP_PIN.assets.linuxArm64.sha256, format: 'raw', executablePath: 'yt-dlp'},
		...FFMPEG_PACKAGE_PINS
	]
}
