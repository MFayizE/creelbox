import {app, ipcMain} from 'electron'
import type {ZodType} from 'zod'
import {createAppError, unknownToMessage} from '@main/utils/errorFactory.js'
import {fail, type Result} from '@shared/result.js'
import type {AppError, CommonPaths} from '@shared/types.js'

function zodToError(errorMessage: string): AppError {
	return createAppError('validation', errorMessage)
}

export function toIpcFailure(message: string): Result<never> {
	return fail(createAppError('ipc', message))
}

export function toUnknownFailure(error: unknown): Result<never> {
	return fail(createAppError('unknown', unknownToMessage(error)))
}

function safeAppPath(name: Parameters<typeof app.getPath>[0]): string | null {
	try {
		return app.getPath(name)
	} catch {
		return null
	}
}

export function buildCommonPaths(): CommonPaths {
	const isFlatpak = !!process.env.FLATPAK_ID
	return {downloads: safeAppPath('downloads'), videos: safeAppPath('videos'), music: safeAppPath('music'), ...(isFlatpak ? {} : {desktop: safeAppPath('desktop'), documents: safeAppPath('documents'), pictures: safeAppPath('pictures'), home: safeAppPath('home')})}
}

let trustedMainWebContents: Electron.WebContents | null = null

export function setTrustedIpcSender(webContents: Electron.WebContents | null): void {
	trustedMainWebContents = webContents
}

export function clearTrustedIpcSender(webContents: Electron.WebContents): void {
	if (trustedMainWebContents === webContents) trustedMainWebContents = null
}

export function isTrustedIpcSender(event: unknown): boolean {
	if (!trustedMainWebContents) return false
	if (!event || typeof event !== 'object' || !('sender' in event) || !('senderFrame' in event)) return false
	const sender = (event as {sender?: unknown}).sender
	const senderFrame = (event as {senderFrame?: {url?: string} | null}).senderFrame
	if (!sender || !senderFrame) return false
	if (sender !== trustedMainWebContents) return false
	if (senderFrame !== trustedMainWebContents.mainFrame) return false
	const frameUrl = senderFrame.url ?? ''
	return frameUrl === '' || frameUrl.startsWith('file://') || frameUrl.startsWith('http://127.0.0.1:') || frameUrl.startsWith('http://localhost:')
}

export function handle<T, R, E = AppError>(channel: string, schema: ZodType<T>, fn: (data: T) => Promise<Result<R, E>>): void {
	ipcMain.removeHandler(channel)
	ipcMain.handle(channel, async (event, payload: unknown) => {
		if (!isTrustedIpcSender(event)) {
			return toIpcFailure('Untrusted IPC sender')
		}
		const parsed = schema.safeParse(payload ?? {})
		if (!parsed.success) {
			return fail(zodToError(parsed.error.issues[0]?.message ?? `Invalid ${channel} payload`))
		}
		try {
			return await fn(parsed.data)
		} catch (error) {
			return toUnknownFailure(error)
		}
	})
}

export type RawIpcListener = (event: Electron.IpcMainInvokeEvent, ...args: unknown[]) => unknown

export function handleRaw(channel: string, listener: RawIpcListener): void {
	ipcMain.removeHandler(channel)
	ipcMain.handle(channel, (event, ...args: unknown[]) => {
		if (!isTrustedIpcSender(event)) {
			return toIpcFailure('Untrusted IPC sender')
		}
		return listener(event, ...args)
	})
}

export type OnIpcListener = (event: Electron.IpcMainEvent, ...args: unknown[]) => void

export function handleOn(channel: string, listener: OnIpcListener): void {
	ipcMain.removeAllListeners(channel)
	ipcMain.on(channel, (event, ...args: unknown[]) => {
		if (!isTrustedIpcSender(event)) return
		listener(event, ...args)
	})
}
