// Single source of truth for Creelbox's pinned yt-dlp release and hashes (M-172).
// Desktop fallback index and parity checks import this module so the version
// and verified SHA-256 digests stay in one place.

export const YT_DLP_PIN = {
	version: '2026.12.06',
	releaseUrl: 'https://github.com/yt-dlp/yt-dlp/releases/download/2026.12.06',
	assets: {
		win32: {file: 'yt-dlp.exe', size: 23634477, sha256: 'ac8abef21e2c2a6a341cff7969b05497aad40390b22beb5ab1bd1cdcf8792df5'},
		darwin: {file: 'yt-dlp_macos', size: 37491008, sha256: '4cc85940e10e5d7f8705d1461dba87fda6d9f703fc3ea3de978349c4492c1417'},
		linuxX64: {file: 'yt-dlp_linux', size: 41146552, sha256: 'babeaad74de6d6457ea026b3934fff8de57e0d65a353d93895957af07c427046'},
		linuxArm64: {file: 'yt-dlp_linux_aarch64', size: 40762104, sha256: '08f4e51c5b8ed97db1a9ee4b0a30d4865472223f8ebb8684dc343f726e2cac31'}
	},
	// Parity scripts execute the pure-Python zipapp aligned with the desktop pin (M-172).
	zipapp: {version: '2026.12.06', sha256: '72dc239eb5d7706361f166198753981d5353ef2d44672d0a5034a57ce595b26d'}
} as const
