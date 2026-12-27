// What the window asks of the system for the user: a chooser, the clipboard,
// another program. Each says so when the system refuses, so no caller can
// forget to and leave a button that does nothing.

import type {DependencyId} from '@shared/types.js'
import type {Result} from '@shared/result.js'
import {notify} from './notify.js'

const folderFailed = (error: unknown): void => notify.folderPickerFailed(error)
const fileFailed = (error: unknown): void => notify.filePickerFailed(error)

// The picked path, or null when the user cancelled or the chooser failed.
async function pick(open: () => Promise<Result<{path: string | null}>>, failed: (error: unknown) => void): Promise<string | null> {
	try {
		const result = await open()
		if (result.ok) return result.data.path
		failed(result.error)
	} catch (error) {
		failed(error)
	}
	return null
}

// An empty folder setting means no starting point, not a folder without a name.
const startAt = (dir: string | undefined): string | undefined => (dir === '' ? undefined : dir)

export const pickFolder = (from?: string): Promise<string | null> => pick(() => window.appApi.dialog.chooseFolder(startAt(from)), folderFailed)

export const pickBrowserProfileFolder = (from?: string): Promise<string | null> => pick(() => window.appApi.dialog.chooseBrowserProfileFolder(startAt(from)), folderFailed)

export const pickCookiesFile = (): Promise<string | null> => pick(() => window.appApi.dialog.chooseFile(), fileFailed)

export const pickExecutable = (tool: DependencyId): Promise<string | null> => pick(() => window.appApi.dialog.chooseExecutable(tool), fileFailed)

export async function copyText(text: string): Promise<boolean> {
	try {
		await navigator.clipboard.writeText(text)
		return true
	} catch (error) {
		notify.copyFailed(error)
		return false
	}
}

export async function openLink(url: string): Promise<void> {
	try {
		const result = await window.appApi.shell.openExternal(url)
		if (!result.ok) notify.shellActionFailed('openExternal', result.error)
	} catch (error) {
		notify.shellActionFailed('openExternal', error)
	}
}

export async function openFolder(dir: string): Promise<void> {
	try {
		const result = await window.appApi.shell.openFolder(dir)
		if (!result.ok) notify.openFolderFailed(result.error)
	} catch (error) {
		notify.openFolderFailed(error)
	}
}
