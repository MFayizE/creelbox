import {lstatSync, readFileSync} from 'node:fs'
import {describe, expect, it} from 'vite-plus/test'

describe('CLAUDE.md', () => {
	// A symlink arrives as a text file with only its target on a Windows account
	// that may not create links, and Claude Code then works without the rules.
	it('is a file of one line that imports AGENTS.md', () => {
		expect(lstatSync('CLAUDE.md').isFile()).toBe(true)
		expect(readFileSync('CLAUDE.md', 'utf8')).toBe('@AGENTS.md\n')
		expect(lstatSync('AGENTS.md').isFile()).toBe(true)
	})
})
