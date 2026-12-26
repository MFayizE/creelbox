// Approved FFmpeg packages, one per desktop target, built and published by this
// fork in MFayizE/creelbox-runtime-binaries alongside GPLv3 license text,
// corresponding FFmpeg source archives, and upstream build recipes (IMP-004).
import type {FfmpegPackageEntry} from '@shared/types.js'

// Creelbox installs whichever entry matches the machine, once, and keeps using
// it across app updates until a newer approval lands here.
//
// These pins are the only place an FFmpeg version is chosen. The runtime index
// generator copies them into every signed v2 index unchanged, and the bundled
// fallback index ships them in the app, so a version changes only through a
// reviewed commit to this file. To approve another build, follow
// dev-docs/ffmpeg-packages.md: build the packages, publish them as a new
// non-latest release, then replace these entries.
export const FFMPEG_PACKAGE_PINS: readonly FfmpegPackageEntry[] = [
	{
		id: 'ffmpeg',
		version: 'n9.1-7-gb19b76de55',
		platform: 'win32',
		arch: 'x64',
		url: 'https://github.com/MFayizE/creelbox-runtime-binaries/releases/download/ffmpeg-2026.12.26/creelbox-ffmpeg-win32-x64.tar.br',
		mirrors: [],
		size: 50410029,
		sha256: '265e433c970d7cc6c7d19f1ce732f085ead84ce3a3e43280967888a3c7d6b8df',
		format: 'tar.br',
		ffmpegPath: 'ffmpeg.exe',
		ffprobePath: 'ffprobe.exe',
		files: [
			{path: 'avcodec-63.dll', size: 122864128},
			{path: 'avdevice-63.dll', size: 4950528},
			{path: 'avfilter-12.dll', size: 38067200},
			{path: 'avformat-63.dll', size: 23234560},
			{path: 'avutil-61.dll', size: 3055104},
			{path: 'ffmpeg.exe', size: 575488},
			{path: 'ffprobe.exe', size: 279040},
			{path: 'NOTICE.txt', size: 889},
			{path: 'swresample-7.dll', size: 754688},
			{path: 'swscale-10.dll', size: 2422784}
		],
		links: []
	},
	{
		id: 'ffmpeg',
		version: '9.1',
		platform: 'darwin',
		arch: 'x64',
		url: 'https://github.com/MFayizE/creelbox-runtime-binaries/releases/download/ffmpeg-2026.12.26/creelbox-ffmpeg-darwin-x64.tar.br',
		mirrors: [],
		size: 27811340,
		sha256: '1c81e79f289be2fcb283be978e4c070d1927e9773b56307bf0eedb609c626542',
		format: 'tar.br',
		ffmpegPath: 'ffmpeg',
		ffprobePath: 'ffprobe',
		files: [
			{path: 'ffmpeg', size: 95329264},
			{path: 'ffprobe', size: 95121072},
			{path: 'NOTICE.txt', size: 889}
		],
		links: []
	},
	{
		id: 'ffmpeg',
		version: '9.1',
		platform: 'darwin',
		arch: 'arm64',
		url: 'https://github.com/MFayizE/creelbox-runtime-binaries/releases/download/ffmpeg-2026.12.26/creelbox-ffmpeg-darwin-arm64.tar.br',
		mirrors: [],
		size: 22629791,
		sha256: '8abcd8d638c9a0d2dbe1c0709b1b59d05345562be4613558251579cf41995dea',
		format: 'tar.br',
		ffmpegPath: 'ffmpeg',
		ffprobePath: 'ffprobe',
		files: [
			{path: 'ffmpeg', size: 66848272},
			{path: 'ffprobe', size: 66656944},
			{path: 'NOTICE.txt', size: 889}
		],
		links: []
	},
	{
		id: 'ffmpeg',
		version: 'n9.1-7-gb19b76de55',
		platform: 'linux',
		arch: 'x64',
		url: 'https://github.com/MFayizE/creelbox-runtime-binaries/releases/download/ffmpeg-2026.12.26/creelbox-ffmpeg-linux-x64.tar.br',
		mirrors: [],
		size: 53162448,
		sha256: '65460dcd07d5faf4cdfff19e2c95e5e63cf5aee81372c5ed6ed10b54f20b7dbf',
		format: 'tar.br',
		ffmpegPath: 'ffmpeg',
		ffprobePath: 'ffprobe',
		files: [
			{path: 'ffmpeg', size: 538840},
			{path: 'ffprobe', size: 235664},
			{path: 'libavcodec.so.63.24.100', size: 123574672},
			{path: 'libavdevice.so.63.5.100', size: 5655848},
			{path: 'libavfilter.so.12.8.100', size: 39416128},
			{path: 'libavformat.so.63.16.100', size: 25995296},
			{path: 'libavutil.so.61.19.100', size: 8646312},
			{path: 'libswresample.so.7.6.100', size: 506824},
			{path: 'libswscale.so.10.5.100', size: 2332632},
			{path: 'NOTICE.txt', size: 889}
		],
		links: [
			{path: 'libavcodec.so', target: 'libavcodec.so.63.24.100'},
			{path: 'libavcodec.so.63', target: 'libavcodec.so.63.24.100'},
			{path: 'libavdevice.so', target: 'libavdevice.so.63.5.100'},
			{path: 'libavdevice.so.63', target: 'libavdevice.so.63.5.100'},
			{path: 'libavfilter.so', target: 'libavfilter.so.12.8.100'},
			{path: 'libavfilter.so.12', target: 'libavfilter.so.12.8.100'},
			{path: 'libavformat.so', target: 'libavformat.so.63.16.100'},
			{path: 'libavformat.so.63', target: 'libavformat.so.63.16.100'},
			{path: 'libavutil.so', target: 'libavutil.so.61.19.100'},
			{path: 'libavutil.so.61', target: 'libavutil.so.61.19.100'},
			{path: 'libswresample.so', target: 'libswresample.so.7.6.100'},
			{path: 'libswresample.so.7', target: 'libswresample.so.7.6.100'},
			{path: 'libswscale.so', target: 'libswscale.so.10.5.100'},
			{path: 'libswscale.so.10', target: 'libswscale.so.10.5.100'}
		]
	},
	{
		id: 'ffmpeg',
		version: 'n9.1-7-gb19b76de55',
		platform: 'linux',
		arch: 'arm64',
		url: 'https://github.com/MFayizE/creelbox-runtime-binaries/releases/download/ffmpeg-2026.12.26/creelbox-ffmpeg-linux-arm64.tar.br',
		mirrors: [],
		size: 46770612,
		sha256: '36285963743f91bf88e3667d14b7731d7438e6e79bd5ec0295d3be71ab690efd',
		format: 'tar.br',
		ffmpegPath: 'ffmpeg',
		ffprobePath: 'ffprobe',
		files: [
			{path: 'ffmpeg', size: 526656},
			{path: 'ffprobe', size: 264448},
			{path: 'libavcodec.so.63.24.100', size: 90026480},
			{path: 'libavdevice.so.63.5.100', size: 5334096},
			{path: 'libavfilter.so.12.8.100', size: 31593656},
			{path: 'libavformat.so.63.16.100', size: 23445768},
			{path: 'libavutil.so.61.19.100', size: 6445064},
			{path: 'libswresample.so.7.6.100', size: 330240},
			{path: 'libswscale.so.10.5.100', size: 1640456},
			{path: 'NOTICE.txt', size: 889}
		],
		links: [
			{path: 'libavcodec.so', target: 'libavcodec.so.63.24.100'},
			{path: 'libavcodec.so.63', target: 'libavcodec.so.63.24.100'},
			{path: 'libavdevice.so', target: 'libavdevice.so.63.5.100'},
			{path: 'libavdevice.so.63', target: 'libavdevice.so.63.5.100'},
			{path: 'libavfilter.so', target: 'libavfilter.so.12.8.100'},
			{path: 'libavfilter.so.12', target: 'libavfilter.so.12.8.100'},
			{path: 'libavformat.so', target: 'libavformat.so.63.16.100'},
			{path: 'libavformat.so.63', target: 'libavformat.so.63.16.100'},
			{path: 'libavutil.so', target: 'libavutil.so.61.19.100'},
			{path: 'libavutil.so.61', target: 'libavutil.so.61.19.100'},
			{path: 'libswresample.so', target: 'libswresample.so.7.6.100'},
			{path: 'libswresample.so.7', target: 'libswresample.so.7.6.100'},
			{path: 'libswscale.so', target: 'libswscale.so.10.5.100'},
			{path: 'libswscale.so.10', target: 'libswscale.so.10.5.100'}
		]
	}
]
