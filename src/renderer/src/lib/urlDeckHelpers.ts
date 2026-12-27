import {cleanUrl} from '@shared/cleanUrl.js'
import {classifyPastedText} from '@shared/clipboardLinks.js'

/**
 * Normalizes tracking parameters across pasted single or multi-line links
 * while leaving plain lines and separators intact.
 */
export function cleanDeckPasteText(raw: string): string {
	const kind = classifyPastedText(raw).kind
	if (kind === 'bulk') {
		return raw
			.split(/(\r?\n)/)
			.map((part, index) =>
				index % 2 === 1
					? part
					: part
							.split(/(\s+|,+)/)
							.map(token => (/^https?:\/\//i.test(token) ? cleanUrl(token) : token))
							.join('')
			)
			.join('')
	}
	return cleanUrl(raw)
}

/**
 * Drops a resolved URL token from the composer field even when multiple links
 * share a line (comma/space separated), carry list numbering, trailing dots,
 * or share a prefix with a longer URL (for example `/1` next to `/11`).
 */
export function dropUrlFromBatchText(wizardUrl: string, targetUrl: string): string {
	const URL_TOKEN_RE = /https?:\/\/[^\s,]+/gi
	const stripTrailingPunct = (token: string): {core: string; trailing: string} => {
		const match = /^(.+?)([.,;:!?]+)$/.exec(token)
		return match ? {core: match[1], trailing: match[2]} : {core: token, trailing: ''}
	}
	const isTarget = (token: string): boolean => {
		const {core} = stripTrailingPunct(token)
		return core === targetUrl || cleanUrl(core) === targetUrl
	}

	const keptLines: string[] = []
	for (const line of wizardUrl.split('\n')) {
		const trimmed = line.trim()
		if (!trimmed) continue
		const tokens = trimmed.match(URL_TOKEN_RE)
		if (!tokens) {
			keptLines.push(line)
			continue
		}
		if (!tokens.some(isTarget)) {
			keptLines.push(line)
			continue
		}
		const remaining = line.replace(URL_TOKEN_RE, match => {
			if (isTarget(match)) return ''
			return match
		})
		// Drop the whole line when no URL remains (for example "1. https://...").
		if (!/https?:\/\//i.test(remaining)) continue
		const cleaned = remaining
			.replace(/\s*,\s*(?=,|$)/g, '')
			.replace(/^\s*,\s*/, '')
			.replace(/\s{2,}/g, ' ')
			.trim()
		if (cleaned) keptLines.push(cleaned)
	}
	return keptLines.join('\n')
}
