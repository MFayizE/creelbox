import {describe, expect, it} from 'vite-plus/test'
import {parseGradleProperty, parsePythonRequirement, summarizeNativePins} from '../../scripts/check-native-versions.js'

describe('check-native-versions (M-174)', () => {
	it('parses pinned Python requirement from build.gradle', () => {
		expect(parsePythonRequirement('install("yt-dlp==2026.12.12")', 'yt-dlp')).toBe('2026.12.12')
		expect(parsePythonRequirement('install("yt-dlp-ejs==0.9.0")', 'yt-dlp-ejs')).toBe('0.9.0')
		expect(parsePythonRequirement('install("other==1.0.0")', 'yt-dlp')).toBeNull()
	})

	it('parses Gradle properties and summarizes repo native pins', () => {
		expect(parseGradleProperty("ext { chaquopyVersion = '17.0.0' }", 'chaquopyVersion')).toBe('17.0.0')
		const pins = summarizeNativePins({electron: '45.7.0', node: '24.21.0', ytDlpDesktop: '2026.12.06', ytDlpAndroid: '2026.12.12', quickJs: 'v0.9.0', chaquopy: '17.0.0'})
		expect(pins.length).toBe(6)
		expect(pins.find(p => p.name === 'yt-dlp (desktop)')?.version).toBe('2026.12.06')
	})
})
