import {z} from 'zod'
import {supportedLangSchema, uiThemeSchema, limitRateSchema} from './schemas.js'

export const interfaceSizeChangeSchema = z.enum(['larger', 'smaller', 'reset'])
export type InterfaceSizeChange = z.infer<typeof interfaceSizeChangeSchema>

// What the native application menu asks the renderer to do. The renderer owns
// UI state, so a menu pick is a request, applied through the same store actions
// as the footer controls. A speed limit left out means no limit.
export const menuActionSchema = z.discriminatedUnion('kind', [
	z.object({kind: z.literal('about')}),
	z.object({kind: z.literal('share')}),
	z.object({kind: z.literal('feedback')}),
	z.object({kind: z.literal('settings')}),
	z.object({kind: z.literal('logs')}),
	z.object({kind: z.literal('diagnostics')}),
	z.object({kind: z.literal('interfaceSize'), change: interfaceSizeChangeSchema}),
	z.object({kind: z.literal('speedLimit'), limitRate: limitRateSchema.optional()}),
	z.object({kind: z.literal('theme'), theme: uiThemeSchema}),
	z.object({kind: z.literal('language'), language: supportedLangSchema})
])
export type MenuAction = z.infer<typeof menuActionSchema>
