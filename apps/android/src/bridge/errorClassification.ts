import {classifyYtDlpStderr, type ClassifierKind} from 'ytdlp-errors'
import type {LocalizedError, ProbeError} from '@shared/types.js'

/**
 * Wordings the shared classifier leaves as `unknown`, tried after it. The first
 * match wins, so a page that is gone comes before the login hint yt-dlp may add.
 */
const MORE_PATTERNS: ReadonlyArray<readonly [ClassifierKind, RegExp]> = [
	['botBlock', /anti-bot challenge/i],
	['unavailable', /\bvideo unavailable\b|\bno longer available\b|\bhas been (?:removed|deleted)\b|\bdoes not exist\b|\bHTTP Error (?:404|410)\b/i],
	['loginRequired', /--cookies(?:-from-browser)?\b[^\n]*\bfor the authentication\b|\b(?:account|video|post|profile|playlist) is private\b|\bmembers[- ]only\b|\bnot logged in\b|\byou (?:need to|must) (?:log|sign) in\b/i],
	// Python's words for a missing connection; "No address associated with hostname" is Android's.
	['network', /\bfailed to resolve\b|\bno address associated with hostname\b|\bname or service not known\b|\btemporary failure in name resolution\b|\bconnection (?:refused|aborted|timed out)\b|\bremote end closed connection\b|\bsoftware caused connection abort\b/i]
]

/** Names the reason in what the engine said. `raw` keeps its words. */
export function classifyEngineError(raw: string): LocalizedError {
	const {kind} = classifyYtDlpStderr(raw)
	if (kind !== 'unknown') return {kind, raw}
	return {kind: MORE_PATTERNS.find(([, pattern]) => pattern.test(raw))?.[0] ?? 'unknown', raw}
}

/** A link check that failed. Being cancelled, and a list with nothing in it, are no failures of yt-dlp. */
export function probeErrorFor(code: string, message: string): ProbeError {
	if (code === 'cancelled' || code === 'playlist_empty') return {kind: 'other', code, message}
	return {kind: 'ytdlp', error: classifyEngineError(message)}
}

/** What a caught value says. */
export const messageOf = (error: unknown): string => (error instanceof Error && error.message ? error.message : String(error))
