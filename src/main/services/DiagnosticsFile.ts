import fs from 'node:fs/promises'
import path from 'node:path'
import {setImmediate as nextTurn} from 'node:timers/promises'
import {redactDiagnosticLog} from './diagnosticRedaction.js'

export interface DiagnosticsFileInput {
	/** The active log; its rotated sibling (`<name>.old<ext>`) is included when present. */
	logPath: string
	outputDir: string
	/** Session context at the moment of export — already free of credentials. */
	context: Record<string, unknown>
	now?: Date
}

// Small enough that one part takes a few milliseconds.
const REDACTION_PART_CHARS = 64 * 1024

// One file a user can attach to a bug report: the session context followed by
// both log files, oldest first, redacted the same way as the feedback upload.
// Rotation keeps only one previous file, so together they are the whole history
// on disk.
export async function writeDiagnosticsFile({logPath, outputDir, context, now = new Date()}: DiagnosticsFileInput): Promise<string> {
	const parsed = path.parse(logPath)
	const oldLogPath = path.join(parsed.dir, `${parsed.name}.old${parsed.ext}`)
	const [oldLog, currentLog] = await Promise.all([readIfPresent(oldLogPath), readIfPresent(logPath)])

	const content = [
		'Creelbox diagnostics',
		`Generated: ${now.toISOString()}`,
		'User folder names are removed. Links keep only what names the video or playlist. Titles are kept.',
		'',
		'== Session context ==',
		JSON.stringify(context, null, 2),
		'',
		`== ${path.basename(oldLogPath)} ==`,
		oldLog ?? '(not present)',
		'',
		`== ${path.basename(logPath)} ==`,
		currentLog ?? '(not present)'
	].join('\n')

	const filePath = path.join(outputDir, `creelbox-diagnostics-${fileStamp(now)}.txt`)
	await fs.writeFile(filePath, await redactInParts(content), 'utf8')
	return filePath
}

// Both logs together take about a second to redact, and in one go nothing else in
// the app could run: windows froze and downloads stood still. A part ends where a
// new log record starts ("[2026-…"), so no value is ever cut in two.
async function redactInParts(text: string): Promise<string> {
	let redacted = ''
	for (let start = 0; start < text.length;) {
		const recordEnd = text.indexOf('\n[', start + REDACTION_PART_CHARS)
		const end = recordEnd === -1 ? text.length : recordEnd + 1
		redacted += redactDiagnosticLog(text.slice(start, end))
		start = end
		await nextTurn()
	}
	return redacted
}

async function readIfPresent(filePath: string): Promise<string | null> {
	try {
		return await fs.readFile(filePath, 'utf8')
	} catch (error) {
		if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return null
		throw error
	}
}

// UTC, so two exports in the same second collide predictably rather than
// depending on the machine's time zone: 2026-09-14T10:20:30Z → 20260914-102030.
function fileStamp(now: Date): string {
	const iso = now.toISOString()
	return `${iso.slice(0, 10).replaceAll('-', '')}-${iso.slice(11, 19).replaceAll(':', '')}`
}
