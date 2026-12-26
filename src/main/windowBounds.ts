import {WINDOW_MIN_HEIGHT} from '@shared/constants.js'

const FLOOR_MIN_HEIGHT = 480

// On 1366×768 or 1920×1080@150% displays, the usable work area above the
// taskbar is shorter than 760 px (672–720 px). Cap the window's minimum height
// to the display's free height so the footer never sits behind the taskbar.
export function resolveWindowMinHeight(workAreaHeight: number | null | undefined, maxMinHeight: number = WINDOW_MIN_HEIGHT): number {
	if (typeof workAreaHeight !== 'number' || !Number.isFinite(workAreaHeight) || workAreaHeight <= 0) {
		return maxMinHeight
	}
	return Math.min(maxMinHeight, Math.max(FLOOR_MIN_HEIGHT, Math.floor(workAreaHeight)))
}
