import {readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'
import {normalizeExploreAddress} from '../src/ui/ExploreScreen.js'
import {isPurePlaylistUrl} from '../src/ui/playlistUtils.js'

const pullScreenSrc = readFileSync(path.resolve(import.meta.dirname, '../src/ui/PullScreen.tsx'), 'utf8')

describe('IMP-046 shared links, host matching & Explore address rules', () => {
	it('matches collection hosts by exact domain or subdomain, never substring (M-250)', () => {
		expect(isPurePlaylistUrl('https://soundcloud.com.evil.example/sets/x')).toBe(false)
		expect(isPurePlaylistUrl('https://evil-vimeo.com/album/123')).toBe(false)
		expect(isPurePlaylistUrl('https://soundcloud.com/artist/sets/album')).toBe(true)
		expect(isPurePlaylistUrl('https://m.soundcloud.com/artist/sets/album')).toBe(true)
	})

	it('treats search words with dots as searches, not broken URLs (M-270)', () => {
		expect(normalizeExploreAddress('hello.world foo', 'DuckDuckGo')).toContain('duckduckgo.com')
		expect(normalizeExploreAddress('node.js', 'DuckDuckGo')).toContain('duckduckgo.com')
		expect(normalizeExploreAddress('vimeo.com/123', 'DuckDuckGo')).toBe('https://vimeo.com/123')
		expect(normalizeExploreAddress('https://m.youtube.com/', 'DuckDuckGo')).toBe('https://m.youtube.com/')
	})

	it.each(['vimeo.com', 'tiktok.com', 'my.site.co.uk', 'Twitch.tv', 'music.youtube.com', 'site.test.org:8080', 'www.site.photo'])('opens the site when its name is typed: %s', name => {
		expect(normalizeExploreAddress(name, 'DuckDuckGo')).toBe(`https://${name}`)
	})

	it.each(['node.js', 'main.py', 'README.md', 'build.sh', 'lib.rs', 'index.html', 'video.mp4', 'hello.world', 'vimeo', 'vimeo.com videos', 'e.g', '3.14', '.com'])('searches for %s', words => {
		expect(normalizeExploreAddress(words, 'DuckDuckGo')).toBe(`https://duckduckgo.com/?q=${encodeURIComponent(words)}`)
	})

	it('does not falsely promise Share Sheet auto-queues without a tap (M-251)', () => {
		expect(pullScreenSrc).not.toMatch(/queue immediately without switching apps/i)
	})
})
