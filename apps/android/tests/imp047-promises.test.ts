import {readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'
import {errorGuidance} from '../src/ui/errorGuidance.js'
import {resolveEnglishSubtitleLangs} from '../src/ui/InteractiveSheet.js'

const sheetSrc = readFileSync(path.resolve(import.meta.dirname, '../src/ui/InteractiveSheet.tsx'), 'utf8')

describe('IMP-047 Android engine promises', () => {
	it('matches en-GB, en-US, and eng English subtitle codes (M-090)', () => {
		const videoBase = {kind: 'video' as const, extractor: 'youtube', extractorKey: 'Youtube', webpageUrl: 'https://www.youtube.com/watch?v=1', isAudioOnlySource: false, videoId: '1', title: 'T', thumbnail: '', formats: [], subtitles: {}, automaticCaptions: {}, isLive: false, hasDrm: false}
		expect(resolveEnglishSubtitleLangs({...videoBase, subtitles: {'en-GB': [{ext: 'vtt'}]}})).toEqual(['en-GB'])
		expect(resolveEnglishSubtitleLangs({...videoBase, automaticCaptions: {'en-US': [{ext: 'vtt'}]}})).toEqual(['en-US'])
		expect(resolveEnglishSubtitleLangs({...videoBase, subtitles: {eng: [{ext: 'vtt'}]}})).toEqual(['eng'])
		expect(resolveEnglishSubtitleLangs({...videoBase, subtitles: {en: [{ext: 'vtt'}], 'en-GB': [{ext: 'vtt'}]}})).toEqual(['en'])
		expect(resolveEnglishSubtitleLangs(null)).toEqual(['en'])
	})

	it('labels the best codec option as Best quality rather than AV1/VP9 (M-266)', () => {
		expect(sheetSrc).toContain('Best quality')
		expect(sheetSrc).not.toContain('Best (AV1/VP9)')
	})

	it('gives cookies-file-specific sign-in guidance when a cookies file is imported (M-091)', () => {
		const withCookies = errorGuidance({kind: 'loginRequired', raw: 'Sign in required'}, 'https://vimeo.com/123', {explore: true, cookiesFile: true})
		expect(withCookies.message).toMatch(/cookies file/i)
		expect(withCookies.signInAddress).toBeNull()

		const withExplore = errorGuidance({kind: 'loginRequired', raw: 'Sign in required'}, 'https://vimeo.com/123', {explore: true, cookiesFile: false})
		expect(withExplore.message).toMatch(/Explore/i)
	})
})
