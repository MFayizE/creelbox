import prettyBytes from 'pretty-bytes'

import {RTL_LANGS} from './i18n/rtl.js'

// Returns the input only if it's a non-empty string; otherwise undefined.
// Used in lieu of `||` where we want empty-string-as-falsy semantics
// (which `??` does not provide) without per-call eslint-disables.
export function nonEmpty(s: string | null | undefined): string | undefined {
	return s && s.length > 0 ? s : undefined
}

// Right-to-left text would draw a number and its Latin unit the wrong way round
// ("MiB 1.5"), and a frame's height before its width. These marks, which no one
// sees, hold them in reading order.
function inReadingOrder(text: string, locale: string | undefined): string {
	const rtl: ReadonlySet<string> = RTL_LANGS
	return locale !== undefined && rtl.has(locale) ? `\u2066${text}\u2069` : text
}

function binarySize(bytes: number, locale: string | undefined): string {
	return prettyBytes(bytes, {binary: true, locale, minimumFractionDigits: 1, maximumFractionDigits: 1})
}

// Sizes are counted in 1024s, so they carry binary unit names (KiB, MiB, GiB).
// `locale` is the UI language; without one the digits stay plain en-US.
export function humanSize(bytes: number, locale?: string): string {
	return inReadingOrder(binarySize(bytes, locale), locale)
}

// A size that is only an estimate: ~1.5 GiB.
export function approximateSize(bytes: number, locale?: string): string {
	return inReadingOrder(`~${binarySize(bytes, locale)}`, locale)
}

// Bitrates count in 1000s: 850 kbps, 2.6 Mbps. `locale` as for humanSize.
export function humanBitrate(kbps: number, locale?: string): string {
	if (kbps < 1000) return inReadingOrder(`${new Intl.NumberFormat(locale ?? 'en-US', {maximumFractionDigits: 0}).format(kbps)} kbps`, locale)
	return inReadingOrder(`${new Intl.NumberFormat(locale ?? 'en-US', {minimumFractionDigits: 1, maximumFractionDigits: 1}).format(kbps / 1000)} Mbps`, locale)
}

// A frame's width × height: 1920×800. The locale's digits, without grouping, which no one writes in a frame size.
export function frameSize(width: number, height: number, locale?: string): string {
	const digits = new Intl.NumberFormat(locale ?? 'en-US', {useGrouping: false, maximumFractionDigits: 0})
	return inReadingOrder(`${digits.format(width)}×${digits.format(height)}`, locale)
}

// About three significant digits, for narrow columns: 1.5 KiB, 137 MiB.
export function compactSize(bytes: number, locale?: string): string {
	return inReadingOrder(prettyBytes(bytes, {binary: true, locale}), locale)
}
