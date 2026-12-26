import {z} from 'zod'

// Why the queue holds back waiting rows: they cannot connect, or yt-dlp does not start.
const queueStartsHeldReasonSchema = z.enum(['connection', 'tool'])
export type QueueStartsHeldReason = z.infer<typeof queueStartsHeldReasonSchema>

// Wire format for queue:event:startsHeld.
export interface QueueStartsHeldEventPayload {
	reason: QueueStartsHeldReason
}
