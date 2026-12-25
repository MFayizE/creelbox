import {constants as fsConstants} from 'node:fs'
import {access} from 'node:fs/promises'
import path from 'node:path'

// AppImageUpdater unlinks and replaces $APPIMAGE in place. When the file or
// its parent folder is read-only (for example /opt owned by root), checking
// writability up front lets the banner offer a manual download instead of
// tearing down downloads and failing mid-install.
export async function canSelfUpdateAppImage(appImagePath: string | undefined = process.env.APPIMAGE, platform: NodeJS.Platform = process.platform): Promise<boolean> {
	if (platform !== 'linux' || !appImagePath) return false
	try {
		await access(appImagePath, fsConstants.W_OK)
		await access(path.posix.dirname(appImagePath), fsConstants.W_OK)
		return true
	} catch {
		return false
	}
}
