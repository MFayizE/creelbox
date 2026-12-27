import {HOMEBREW_CASK, RELEASES_URL} from '@shared/constants.js'
import type {InstallChannel, UpdateAvailablePayload} from '@shared/types.js'
import type {UpdateProgressPayload} from '@shared/updaterTypes.js'

// `runnable` commands also get a Run button: the main process executes the
// matching upgrade itself. Copy-only commands are ones the app cannot run.
// `homebrewCommand` rides next to a download: a DMG install on a Mac that has
// brew can move under Homebrew while updating (the command is always run by
// the main process, never taken from here).
export type Action = {kind: 'install'} | {kind: 'download'; homebrewCommand?: string} | {kind: 'command'; cmd: string; runnable: boolean}
type BannerMessageKey = 'update.message.generic' | 'update.message.homebrew' | 'update.message.macosDirect' | 'update.message.macosDirectHomebrew' | 'update.message.portable'
type BannerButtonKey = 'update.downloadDmg'

export interface BannerCopy {
	messageKey: BannerMessageKey
	buttonKey?: BannerButtonKey
}

// Takes the whole notice, so no caller can leave out what main found on this machine.
export function resolveAction(info: UpdateAvailablePayload, platform: NodeJS.Platform): Action {
	const channel: InstallChannel = info.installChannel
	switch (channel) {
		case 'scoop':
			return {kind: 'command', cmd: 'scoop update creelbox', runnable: false}
		case 'homebrew':
			return {kind: 'command', cmd: `brew upgrade --cask ${HOMEBREW_CASK}`, runnable: true}
		case 'winget':
			return {kind: 'install'}
		case 'portable':
		// electron-updater cannot replace a tar.gz or running portable .exe; send
		// the user directly to the announced release asset page on GitHub.
		case 'tarball':
			return {kind: 'download'}
		case 'appimage':
			return info.appImageSelfUpdateAvailable === false ? {kind: 'download'} : {kind: 'install'}
		case 'direct':
			if (platform !== 'darwin') return {kind: 'install'}
			if (info.macSelfUpdateAvailable) return {kind: 'install'}
			return info.homebrewAvailable ? {kind: 'download', homebrewCommand: `brew install --cask --force ${HOMEBREW_CASK}`} : {kind: 'download'}
		// Creelbox's Flatpak repo serves updates; the sandboxed app cannot replace
		// its own files, so the user runs the update.
		case 'flatpak':
			return {kind: 'command', cmd: 'flatpak update io.github.MFayizE.Creelbox', runnable: false}
		default: {
			// Exhaustiveness check — adding a channel without handling here is a type error.
			const _exhaustive: never = channel
			void _exhaustive
			return {kind: 'download'}
		}
	}
}

// Where a download action points: the announced version's GitHub Release page
// (`tags/v<version>`), rather than `/releases/latest` (which resolves to stable
// even on beta) or an unregistered homepage.
export function resolveDownloadUrl(info: UpdateAvailablePayload): string {
	return `${RELEASES_URL}/tag/v${info.version}`
}

export function resolveBannerCopy(info: UpdateAvailablePayload, platform: NodeJS.Platform): BannerCopy {
	if (info.installChannel === 'homebrew') return {messageKey: 'update.message.homebrew'}
	if (info.installChannel === 'portable') return {messageKey: 'update.message.portable'}
	if (info.installChannel === 'direct' && platform === 'darwin' && !info.macSelfUpdateAvailable) {
		return {messageKey: info.homebrewAvailable ? 'update.message.macosDirectHomebrew' : 'update.message.macosDirect', buttonKey: 'update.downloadDmg'}
	}
	return {messageKey: 'update.message.generic'}
}

// Null until the first bytes arrive.
export function updatePercent(progress: UpdateProgressPayload | null): number | null {
	return progress && progress.percent > 0 ? Math.min(100, Math.round(progress.percent)) : null
}
