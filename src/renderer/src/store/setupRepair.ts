import {notify} from '../lib/notify.js'
import type {GetState, SetState, SystemSlice} from './types.js'

// A saved dependency override must be verified by a forced warmup, but every
// warmup entry point returns early while another warmup holds warmupRunning.
// An override saved during any warmup — its own earlier repair, startup, a
// manual retry, Homebrew, or winget — records the request here instead, and
// whichever warmup finishes runs one forced repair against what landed.
let overrideRepairPending = false

export async function repairAfterOverrideSave(get: GetState): Promise<void> {
	if (get().warmupRunning) {
		overrideRepairPending = true
		return
	}
	await get().repairWarmup()
}

export function drainOverrideRepair(get: GetState): void {
	if (!overrideRepairPending) return
	overrideRepairPending = false
	void get().repairWarmup()
}

interface SetupRepairDeps {
	set: SetState
	get: GetState
	// Saves the tools a package manager installed; false when the settings refused.
	saveMediaTools: (paths: {ffmpeg: string; ffprobe: string}) => Promise<boolean>
}

type SetupRepairActions = Pick<SystemSlice, 'cancelWarmup' | 'repairWarmup' | 'repairYtDlpWithPackageManager' | 'repairFfmpegWithPackageManager'>

/** The ways out of a failed setup: check again, or first let a package manager install the tool. */
export function createSetupRepair({set, get, saveMediaTools}: SetupRepairDeps): SetupRepairActions {
	// `install` answers false when there is nothing new to check.
	async function repair(name: string, install?: () => Promise<boolean>): Promise<void> {
		if (get().warmupRunning) return
		// A package manager's own run cannot be stopped from here; the check after it can.
		set({warmupRunning: true, warmupCancellable: !install})
		try {
			if (install) {
				if (!(await install())) return
				set({warmupCancellable: true})
			}
			const result = await window.appApi.app.warmUp({force: true})
			if (result.ok) {
				set({warmupDiagnostics: result.data.dependencies, warmupBlocking: result.data.blockingFailures, warmupStopped: result.data.cancelled})
			} else {
				notify.warmupFailed(install ? `post-${name} failed` : `${name} failed`, result.error)
			}
		} catch (err) {
			notify.warmupFailed(`${name} threw`, err)
		} finally {
			set({warmupRunning: false, warmupCancellable: false, packageInstall: null})
			drainOverrideRepair(get)
		}
	}

	return {
		cancelWarmup: async () => {
			try {
				await window.appApi.app.cancelWarmup()
			} catch (err) {
				notify.warmupFailed('cancel threw', err)
			}
		},

		repairWarmup: () => repair('repair'),

		repairYtDlpWithPackageManager: manager => {
			const name = `${manager} repair`
			return repair(name, async () => {
				set({packageInstall: manager})
				const installed = manager === 'homebrew' ? await window.appApi.app.installYtDlpWithHomebrew() : await window.appApi.app.installYtDlpWithWinget()
				set({packageInstall: null})
				if (!installed.ok) notify.warmupFailed(`${name} failed`, installed.error)
				return installed.ok
			})
		},

		// Installs FFmpeg with the machine's package manager, then points Creelbox at
		// that copy directly. A retry that went through the managed download first
		// would sit on an unreachable server for a minute before falling back to it.
		repairFfmpegWithPackageManager: manager => {
			const name = `${manager} ffmpeg repair`
			return repair(name, async () => {
				set({packageInstall: manager})
				const installed = manager === 'homebrew' ? await window.appApi.app.installFfmpegWithHomebrew() : await window.appApi.app.installFfmpegWithWinget()
				set({packageInstall: null})
				if (!installed.ok) {
					notify.warmupFailed(`${name} failed`, installed.error)
					return false
				}
				return saveMediaTools({ffmpeg: installed.data.ffmpegPath, ffprobe: installed.data.ffprobePath})
			})
		}
	}
}
