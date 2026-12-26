import fsPromises from 'node:fs/promises'
import path from 'node:path'
import {app, dialog, shell, type BrowserWindow} from 'electron'
import log from 'electron-log/main.js'
import {IPC_CHANNELS} from '@shared/ipc.js'
import {dependencyIdSchema, logsUploadFeedbackPayloadSchema, optionalLocalPathSchema, shellOpenExternalPayloadSchema} from '@shared/ipcSchemas.js'
import {ok} from '@shared/result.js'
import type {BinaryManager} from '@main/services/BinaryManager.js'
import {writeDiagnosticsFile} from '@main/services/DiagnosticsFile.js'
import {uploadFeedbackDiagnostic} from '@main/services/FeedbackDiagnostics.js'
import {approveExecutablePath, isValidLocalExecutablePath} from './approvedExecutablePaths.js'
import {handle, handleRaw, toIpcFailure, toUnknownFailure} from './utils.js'

// `describeDiagnosticsContext` supplies the session context for the diagnostics
// file, so these handlers never need to know which services it is built from.
// `allowedFolderRoots` returns directories `shell:openFolder` is allowed to open
// (in addition to `downloads` and folders chosen via `dialog:chooseFolder`).
export function registerFileHandlers(mainWindow: BrowserWindow, binaryManager: BinaryManager, describeDiagnosticsContext: () => Record<string, unknown>, allowedFolderRoots: () => readonly string[] = () => []): void {
	const approvedFolders = new Set<string>()
	const isAllowedFolder = (target: string): boolean => {
		const resolved = path.resolve(target)
		const allowed = [app.getPath('downloads'), ...approvedFolders, ...allowedFolderRoots()]
		return allowed.some(root => {
			if (!root || root.trim().length === 0) return false
			const resolvedRoot = path.resolve(root)
			const rel = path.relative(resolvedRoot, resolved)
			return rel === '' || (!rel.startsWith(`..${path.sep}`) && rel !== '..' && !path.isAbsolute(rel))
		})
	}

	handle(IPC_CHANNELS.chooseFolder, optionalLocalPathSchema, async payload => {
		// Open at the caller's current folder when provided, so "Change folder"
		// starts from where the files already are — not always ~/Downloads.
		const defaultPath = payload && payload.length > 0 ? payload : app.getPath('downloads')
		const result = await dialog.showOpenDialog(mainWindow, {properties: ['openDirectory'], defaultPath})
		const chosen = result.canceled ? null : (result.filePaths[0] ?? null)
		if (chosen && isValidLocalExecutablePath(chosen)) approvedFolders.add(path.resolve(chosen))
		return ok({path: chosen})
	})

	// Browser profiles sit in hidden folders under home (~/.mozilla, ~/.var/app,
	// ~/Library/Application Support), so the dialog starts there and shows them
	// on macOS and Windows; Linux ignores showHiddenFiles (Ctrl+H, as the UI says).
	handle(IPC_CHANNELS.chooseBrowserProfileFolder, optionalLocalPathSchema, async payload => {
		const defaultPath = payload && payload.length > 0 ? payload : app.getPath('home')
		const result = await dialog.showOpenDialog(mainWindow, {properties: ['openDirectory', 'showHiddenFiles'], defaultPath})
		return ok({path: result.canceled ? null : (result.filePaths[0] ?? null)})
	})

	handleRaw(IPC_CHANNELS.chooseFile, async () => {
		try {
			const result = await dialog.showOpenDialog(mainWindow, {
				properties: ['openFile'],
				filters: [
					{name: 'Cookies file', extensions: ['txt']},
					{name: 'All files', extensions: ['*']}
				]
			})
			return ok({path: result.canceled ? null : (result.filePaths[0] ?? null)})
		} catch (error) {
			return toUnknownFailure(error)
		}
	})

	handle(IPC_CHANNELS.shellOpenFolder, optionalLocalPathSchema, async payload => {
		const requestedPath = payload && payload.length > 0 ? payload : null
		const target = requestedPath ?? app.getPath('downloads')
		if (!isAllowedFolder(target)) {
			return toIpcFailure('Folder path is not in an allowed download directory')
		}
		const stat = await fsPromises.stat(target).catch(() => null)
		if (!stat?.isDirectory()) {
			return toIpcFailure('Folder path does not exist or is not a directory')
		}
		const response = await shell.openPath(target)
		if (response) return toIpcFailure(response)
		return ok({opened: true})
	})

	handle(IPC_CHANNELS.shellOpenExternal, shellOpenExternalPayloadSchema, async payload => {
		const parsed = new URL(payload)
		await shell.openExternal(parsed.toString())
		return ok({opened: true})
	})

	handleRaw(IPC_CHANNELS.logsOpenDir, async () => {
		try {
			const logPath = log.transports.file.getFile().path
			if (process.platform === 'win32' || process.platform === 'darwin') {
				shell.showItemInFolder(logPath)
				return ok({opened: true})
			}
			const logsDir = path.dirname(logPath)
			const response = await shell.openPath(logsDir)
			if (response) return toIpcFailure(response)
			return ok({opened: true})
		} catch (error) {
			return toUnknownFailure(error)
		}
	})

	handle(IPC_CHANNELS.logsUploadFeedbackDiagnostic, logsUploadFeedbackPayloadSchema, async payload => {
		const logPath = log.transports.file.getFile().path
		const upload = await uploadFeedbackDiagnostic({logPath, reportId: payload.reportId})
		return ok(upload)
	})

	// Written to Downloads, where the user can find it again, then revealed so
	// the next step — dragging it into an issue — is one move away.
	handleRaw(IPC_CHANNELS.logsSaveDiagnostics, async () => {
		try {
			const filePath = await writeDiagnosticsFile({logPath: log.transports.file.getFile().path, outputDir: app.getPath('downloads'), context: describeDiagnosticsContext()})
			log.info('Diagnostics file saved', {fileName: path.basename(filePath)})
			shell.showItemInFolder(filePath)
			return ok({path: filePath})
		} catch (error) {
			return toUnknownFailure(error)
		}
	})

	handle(IPC_CHANNELS.dialogChooseExecutable, dependencyIdSchema, async binary => {
		const filters =
			process.platform === 'win32'
				? [
						{name: 'Executables', extensions: ['exe']},
						{name: 'All files', extensions: ['*']}
					]
				: [{name: 'All files', extensions: ['*']}]
		const result = await dialog.showOpenDialog(mainWindow, {properties: ['openFile'], filters, title: `Select ${binary} executable`})
		const chosen = result.canceled ? null : (result.filePaths[0] ?? null)
		if (chosen !== null) {
			if (!isValidLocalExecutablePath(chosen) || !approveExecutablePath(chosen)) {
				return toIpcFailure('Selected executable must be a local absolute path')
			}
		}
		return ok({path: chosen})
	})

	handleRaw(IPC_CHANNELS.shellOpenBinariesDir, async () => {
		try {
			const target = binaryManager.getDependencyDir()
			// Nothing may be installed yet on a first launch that failed to download.
			await fsPromises.mkdir(target, {recursive: true})
			const response = await shell.openPath(target)
			if (response) return toIpcFailure(response)
			return ok({opened: true})
		} catch (error) {
			return toUnknownFailure(error)
		}
	})
}
