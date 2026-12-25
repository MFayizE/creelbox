import {z} from 'zod'
import {DEPENDENCY_IDS} from './types.js'

const emptyObjectToUndefined = (value: unknown): unknown => (typeof value === 'object' && value !== null && Object.keys(value).length === 0 ? undefined : value)

const WINDOWS_DRIVE_ABSOLUTE = /^[a-zA-Z]:[\\/]/

export function isSafeLocalPath(value: string): boolean {
	if (value.includes('\0')) return false
	if (value.trim().length === 0) return false
	if (value.startsWith('\\\\') || value.startsWith('//')) return false
	return value.startsWith('/') || WINDOWS_DRIVE_ABSOLUTE.test(value)
}

export const optionalLocalPathSchema = z.preprocess(
	emptyObjectToUndefined,
	z
		.string()
		.refine(val => val.length === 0 || isSafeLocalPath(val), {message: 'Path must be an absolute local path without null bytes'})
		.optional()
)

export const shellOpenExternalPayloadSchema = z.string().refine(
	val => {
		if (val.includes('\0')) return false
		try {
			const parsed = new URL(val)
			return parsed.protocol === 'http:' || parsed.protocol === 'https:'
		} catch {
			return false
		}
	},
	{message: 'Invalid URL for openExternal'}
)

export const dependencyIdSchema = z.enum(DEPENDENCY_IDS)

export const logsUploadFeedbackPayloadSchema = z.object({reportId: z.string({message: 'Invalid feedback report id'}).trim().min(1, 'Invalid feedback report id').max(128)})

export const undoRemoveInputSchema = z.object({undoId: z.string().min(1).max(128)})
