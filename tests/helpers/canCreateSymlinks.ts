// Detects whether the current OS account can create symbolic links (M-337).
// Standard Windows accounts without Developer Mode fail symlink creation with
// EPERM/EACCES; symlink-dependent unit tests skip cleanly instead of failing.

import {mkdtempSync, rmSync, symlinkSync, writeFileSync} from 'node:fs'
import os from 'node:os'
import path from 'node:path'

let cached: boolean | null = null

export function canCreateSymlinks(): boolean {
	if (cached !== null) return cached
	const dir = mkdtempSync(path.join(os.tmpdir(), 'creelbox-symlink-probe-'))
	try {
		const target = path.join(dir, 'target.txt')
		const link = path.join(dir, 'link.txt')
		writeFileSync(target, 'probe', 'utf8')
		symlinkSync(target, link)
		cached = true
	} catch {
		cached = false
	} finally {
		rmSync(dir, {recursive: true, force: true})
	}
	return cached
}
