// @vitest-environment node
import path from 'node:path'
import {beforeEach, describe, expect, it} from 'vite-plus/test'
import {approveExecutablePath, clearApprovedExecutablePathsForTests, isApprovedExecutablePath, isValidLocalExecutablePath} from '@main/ipc/approvedExecutablePaths.js'

describe('approvedExecutablePaths (M-050 / SEC-005)', () => {
	beforeEach(() => {
		clearApprovedExecutablePathsForTests()
	})

	it('rejects relative, UNC, empty, and null-byte executable paths', () => {
		expect(isValidLocalExecutablePath('')).toBe(false)
		expect(isValidLocalExecutablePath('   ')).toBe(false)
		expect(isValidLocalExecutablePath('./yt-dlp')).toBe(false)
		expect(isValidLocalExecutablePath('yt-dlp.exe')).toBe(false)
		expect(isValidLocalExecutablePath('\\\\evil\\share\\yt-dlp.exe')).toBe(false)
		expect(isValidLocalExecutablePath('//evil/share/yt-dlp')).toBe(false)
		expect(isValidLocalExecutablePath(`${path.resolve('/bin/yt-dlp')}\0evil`)).toBe(false)

		expect(approveExecutablePath('\\\\evil\\share\\yt-dlp.exe')).toBe(false)
		expect(approveExecutablePath('./relative')).toBe(false)
	})

	it('accepts only local absolute paths explicitly approved by dialog selection', () => {
		const candidate = process.platform === 'win32' ? 'C:\\Tools\\yt-dlp.exe' : '/usr/local/bin/yt-dlp'
		expect(isValidLocalExecutablePath(candidate)).toBe(true)
		expect(isApprovedExecutablePath(candidate)).toBe(false)

		expect(approveExecutablePath(candidate)).toBe(true)
		expect(isApprovedExecutablePath(candidate)).toBe(true)
		expect(isApprovedExecutablePath(path.resolve(candidate))).toBe(true)
	})
})
