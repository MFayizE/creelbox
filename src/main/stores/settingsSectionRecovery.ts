import fs from 'node:fs'
import path from 'node:path'
import type {ZodObject} from 'zod'
import log from 'electron-log/main.js'

const logger = log.scope('settings')
export const CORRUPT_SETTINGS_BACKUP_FILE = 'settings.corrupt-backup.json'

function isPlainRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value)
}

interface SafeParsableField {
	safeParse(input: unknown): {success: true; data: unknown} | {success: false}
}

function isSafeParsableField(value: unknown): value is SafeParsableField {
	return typeof value === 'object' && value !== null && 'safeParse' in value && typeof value.safeParse === 'function'
}

export interface SectionRecoveryResult<T> {
	data: T
	invalidFields: string[]
}

/**
 * Parses a settings section object field-by-field when the whole-section parse
 * fails, so a single corrupted or retired field never resets all sibling fields.
 */
export function parseSectionByField<T extends object>(schema: ZodObject, value: unknown, defaults: T): SectionRecoveryResult<T> {
	const full = schema.safeParse(value)
	if (full.success) return {data: full.data as T, invalidFields: []}
	if (!isPlainRecord(value)) return {data: defaults, invalidFields: ['(root)']}

	const defaultsRecord = defaults as Record<string, unknown>
	const recovered: Record<string, unknown> = {...defaultsRecord}
	const invalidFields: string[] = []
	for (const [key, fieldSchema] of Object.entries(schema.shape)) {
		if (!(key in value) || !isSafeParsableField(fieldSchema)) continue
		const parsedField = fieldSchema.safeParse(value[key])
		if (parsedField.success) {
			recovered[key] = parsedField.data
		} else {
			recovered[key] = defaultsRecord[key]
			invalidFields.push(key)
		}
	}

	const finalCheck = schema.safeParse(recovered)
	if (finalCheck.success) return {data: finalCheck.data as T, invalidFields}
	return {data: defaults, invalidFields: ['(root)', ...invalidFields]}
}

/**
 * Saves a single backup copy of a damaged `settings.json` before recovered
 * defaults overwrite it. Uses COPYFILE_EXCL so an earlier backup is never
 * overwritten, and mode 0o600 on POSIX so proxy credentials stay restricted.
 */
export function backupCorruptSettingsFile(userDataPath: string): void {
	const src = path.join(userDataPath, 'settings.json')
	const dest = path.join(userDataPath, CORRUPT_SETTINGS_BACKUP_FILE)
	try {
		if (!fs.existsSync(src)) return
		fs.copyFileSync(src, dest, fs.constants.COPYFILE_EXCL)
		if (process.platform !== 'win32') fs.chmodSync(dest, 0o600)
		logger.warn('Backed up damaged settings.json before recovering valid fields', {file: CORRUPT_SETTINGS_BACKUP_FILE})
	} catch (error) {
		if (error instanceof Error && 'code' in error && error.code === 'EEXIST') return
		logger.warn('Could not back up damaged settings.json', {error: error instanceof Error ? error.message : String(error)})
	}
}
