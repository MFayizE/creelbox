/** Text in a bar of fixed width grows with the phone's text size up to this. */
const BAR_LIMIT = 1.15

/** How much the phone enlarges text. The WebView does it after CSS, which cannot ask for it. */
export function measureTextScale(): number {
	const probe = document.createElement('div')
	probe.textContent = 'x'
	probe.setAttribute('aria-hidden', 'true')
	probe.style.cssText = 'position:fixed;visibility:hidden;font-size:100px;line-height:1;padding:0'
	document.body.append(probe)
	const height = probe.offsetHeight
	probe.remove()
	return height > 0 ? height / 100 : 1
}

/** Sets what the bars multiply their text size with. */
export function applyTextCap(): void {
	const scale = measureTextScale()
	document.documentElement.style.setProperty('--text-cap', String(Math.min(scale, BAR_LIMIT) / scale))
}
