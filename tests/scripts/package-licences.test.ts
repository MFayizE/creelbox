import {existsSync, readFileSync} from 'node:fs'
import path from 'node:path'
import {describe, expect, it} from 'vite-plus/test'

const ROOT = path.resolve(import.meta.dirname, '../..')
const read = (rel: string): string => readFileSync(path.join(ROOT, rel), 'utf8')

describe('IMP-005 package licences and notices (M-004, M-165 step a, M-166)', () => {
	it('attributes Antonio Orionus and starting commit 6df64a06 in THIRD_PARTY_NOTICES.txt (M-166)', () => {
		const notices = read('THIRD_PARTY_NOTICES.txt')
		expect(notices).toContain('Antonio Orionus')
		expect(notices).toContain('6df64a06')
		expect(notices).toContain('2026-11-07')
		expect(notices).toContain('Copyright (c) 2026 Antonio Orionus')
		expect(notices).toContain('GPL-3.0-or-later')
	})

	it('removes the three wrong statements from THIRD_PARTY_NOTICES.txt (M-165 step a)', () => {
		const notices = read('THIRD_PARTY_NOTICES.txt')
		expect(notices).not.toContain('Libraries 3 to 5 are bundled, unmodified, into Creelbox for its optional\nExplore ad blocker.')
		expect(notices).not.toContain("It is not bundled with Creelbox's installer.")
		expect(notices).not.toContain('Arroxy License (MIT)')
		expect(notices).toContain('LGPL-3.0-only')
		expect(notices).toContain('yt-dlp')
		expect(notices).toContain('Android')
	})

	it('ships LICENSE and THIRD_PARTY_NOTICES.txt in desktop extraResources and Flatpak (M-004)', () => {
		const builder = read('electron-builder.json5')
		expect(builder).toContain('"from": "LICENSE"')
		expect(builder).toContain('"to": "LICENSE"')
		expect(builder).toContain('"from": "THIRD_PARTY_NOTICES.txt"')
		expect(builder).toContain('"to": "THIRD_PARTY_NOTICES.txt"')

		const flatpak = read('flatpak/io.github.MFayizE.Creelbox.yml.in')
		expect(flatpak).toContain('share/licenses/${FLATPAK_ID}/LICENSE')
		expect(flatpak).toContain('share/licenses/${FLATPAK_ID}/THIRD_PARTY_NOTICES.txt')
		expect(flatpak).toContain('path: ../THIRD_PARTY_NOTICES.txt')
	})

	it('bundles LICENSE and THIRD_PARTY_NOTICES.txt for Android offline viewing (M-004)', () => {
		const androidGradle = read('apps/android/android/app/build.gradle')
		expect(androidGradle).toContain('LICENSE')
		expect(androidGradle).toContain('THIRD_PARTY_NOTICES.txt')
		expect(existsSync(path.join(ROOT, 'apps/android/android/app/src/main/assets/LICENSE'))).toBe(true)
		expect(existsSync(path.join(ROOT, 'apps/android/android/app/src/main/assets/THIRD_PARTY_NOTICES.txt'))).toBe(true)
		expect(read('apps/android/android/app/src/main/assets/THIRD_PARTY_NOTICES.txt')).toContain('Antonio Orionus')
	})

	it('exposes licence, notices, and version-pinned source links in Desktop About and Android Settings (M-004)', () => {
		const about = read('src/renderer/src/components/system/AboutDialog.tsx')
		expect(about).toContain('/LICENSE')
		expect(about).toContain('/tree/v')
		expect(about).toContain('about.sourceCodeLink')

		const settings = read('apps/android/src/ui/SettingsScreen.tsx')
		expect(settings).toContain('Antonio Orionus')
		expect(settings).toContain('6df64a06')
		expect(settings).toContain('THIRD_PARTY_NOTICES.txt')
		expect(settings).toContain('LICENSE')
		expect(settings).toContain('https://github.com/MFayizE/creelbox/tree/v')
	})
})
