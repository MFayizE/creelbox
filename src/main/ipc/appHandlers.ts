import log from 'electron-log/main.js'
import {z} from 'zod'
import {ensureMainLocale} from '@main/i18n.js'
import {IPC_CHANNELS} from '@shared/ipc.js'
import {supportedLangSchema} from '@shared/schemas.js'
import type {SupportedLang} from '@shared/i18n/types.js'
import type {WarmupService} from '@main/services/WarmupService.js'
import type {BinaryManager} from '@main/services/BinaryManager.js'
import type {SettingsStore} from '@main/stores/SettingsStore.js'
import type {ToolStatus, ToolsInfo} from '@shared/api.js'
import type {DependencyDiagnostic} from '@shared/types.js'
import {createAppError} from '@main/utils/errorFactory.js'
import {ok} from '@shared/result.js'
import {approveExecutablePath} from './approvedExecutablePaths.js'
import {handle, handleRaw, toUnknownFailure} from './utils.js'

interface AppHandlerDeps {
	warmupService: WarmupService
	binaryManager: BinaryManager
	settingsStore?: Pick<SettingsStore, 'get'>
	languageRef: {current: SupportedLang}
	// The native menu is labelled in the app language; macOS only, so absent elsewhere.
	onLanguageChanged?: () => void
}

function summarizeSource(diag: DependencyDiagnostic | null): ToolStatus['source'] {
	switch (diag?.source?.kind) {
		case 'managed':
		case 'managedCache':
		case 'cache':
		case 'bundled':
			return 'managed'
		case 'manualOverride':
			return 'custom'
		case 'envOverride':
			return 'env'
		case 'systemPath':
			return 'system'
		default:
			return 'unknown'
	}
}

function firstLine(value: string | undefined): string | null {
	const line = value?.split(/\r?\n/, 1)[0]?.trim()
	return line && line.length > 0 ? line : null
}

function toolStatusFor(diag: DependencyDiagnostic | null, customPath: string | null | undefined): ToolStatus {
	return {source: summarizeSource(diag), version: firstLine(diag?.versionOutput), resolvedPath: diag?.resolvedPath ?? null, customPath: customPath && customPath.length > 0 ? customPath : null}
}

const warmUpInputSchema = z.object({force: z.boolean().optional()}).optional()

export function registerAppHandlers(deps: AppHandlerDeps): void {
	const {warmupService, binaryManager, settingsStore, languageRef, onLanguageChanged} = deps

	handle(IPC_CHANNELS.appGetToolsInfo, z.object({}).optional(), async (): Promise<{ok: true; data: ToolsInfo}> => {
		const settings = settingsStore ? await settingsStore.get() : null
		return ok({ytDlp: toolStatusFor(binaryManager.getLastDiagnostic('yt-dlp'), settings?.common.binaryOverrides?.ytDlp), ffmpeg: toolStatusFor(binaryManager.getLastDiagnostic('ffmpeg'), settings?.common.binaryOverrides?.ffmpeg)})
	})

	handleRaw(IPC_CHANNELS.appWarmUp, (_, payload: unknown) => {
		const parsed = warmUpInputSchema.safeParse(payload)
		if (!parsed.success) {
			const issue = parsed.error.issues[0]?.message ?? 'Invalid warmup payload'
			log.warn('app:warmUp rejected — invalid payload', {issue})
			throw createAppError('validation', issue)
		}
		return warmupService.run(parsed.data ?? {})
	})

	handleRaw(IPC_CHANNELS.appCancelWarmup, () => {
		warmupService.cancel()
	})

	handleRaw(IPC_CHANNELS.appInstallYtDlpHomebrew, async () => {
		try {
			const installedPath = await binaryManager.installYtDlpWithHomebrew()
			approveExecutablePath(installedPath)
			return ok({installedPath})
		} catch (error) {
			return toUnknownFailure(error)
		}
	})

	handleRaw(IPC_CHANNELS.appInstallYtDlpWinget, async () => {
		try {
			const installedPath = await binaryManager.installYtDlpWithWinget()
			approveExecutablePath(installedPath)
			return ok({installedPath})
		} catch (error) {
			return toUnknownFailure(error)
		}
	})

	handleRaw(IPC_CHANNELS.appInstallFfmpegHomebrew, async () => {
		try {
			const installed = await binaryManager.installFfmpegWithHomebrew()
			approveExecutablePath(installed.ffmpegPath)
			approveExecutablePath(installed.ffprobePath)
			return ok(installed)
		} catch (error) {
			return toUnknownFailure(error)
		}
	})

	handleRaw(IPC_CHANNELS.appInstallFfmpegWinget, async () => {
		try {
			const installed = await binaryManager.installFfmpegWithWinget()
			approveExecutablePath(installed.ffmpegPath)
			approveExecutablePath(installed.ffprobePath)
			return ok(installed)
		} catch (error) {
			return toUnknownFailure(error)
		}
	})

	handleRaw(IPC_CHANNELS.appSetLanguage, (_, payload: unknown) => {
		const parsed = supportedLangSchema.safeParse(payload)
		if (parsed.success) {
			languageRef.current = parsed.data
			void ensureMainLocale(parsed.data).then(() => {
				if (languageRef.current === parsed.data) onLanguageChanged?.()
			})
		} else {
			log.warn('app:setLanguage rejected — invalid language', {payload})
		}
	})
}
