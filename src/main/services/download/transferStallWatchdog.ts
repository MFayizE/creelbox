// Stops a yt-dlp run that waits on the network for ever. yt-dlp and ffmpeg can
// go silent on a dead connection without ending, and such a run kept its
// download slot until the user noticed. The run is stopped with its whole
// process tree and reported as a connection failure, so its partial files stay
// and a retry continues them.
//
// Silence means no new line for the whole limit. The limit is far above yt-dlp's
// own waits: 20 s for a socket, at most 20 s between retries, and any longer
// sleep is announced and added. Local work on finished files is silent for as
// long as it takes, so it is never timed.

import log from 'electron-log/main.js'
import {parseYtDlpOutputLine} from 'yt-dlp-bridge/parsers'
import {splitOutputLines} from 'yt-dlp-bridge/runner'
import type {YtDlpResult, YtDlpSignal} from '../YtDlp.js'

const logger = log.scope('downloads')

export const STALL_TIMEOUT_MS = 120_000
// Counted in steps rather than by the clock: a computer that slept must not come
// back to a run that looks hours silent.
const STEP_MS = 5_000

// yt-dlp steps that work on local files, after the download.
const LOCAL_STEP = /^\[(?:Merger|Concat|Fixup\w+|ExtractAudio|VideoConvertor|VideoRemuxer|EmbedThumbnail|EmbedSubtitle|Metadata|ModifyChapters|SplitChapters|MoveFiles)\]/
const DOWNLOAD_LINE = /^\[download\]/
// ffmpeg repeats this line on a timer, also when nothing arrives: only its
// frame, size and time say that something did.
const FFMPEG_STATUS = /^(?:frame=\s*(\d+)\s.*?)?\bsize=\s*(\S+)\s+time=\s*(\S+)/

class TransferStallWatchdog {
	private timer: NodeJS.Timeout | null = null
	private silentMs = 0
	private allowanceMs = 0
	private localStep = false
	private lastFfmpegStatus = ''

	constructor(
		private readonly timeoutMs: number,
		private readonly onStall: () => void
	) {}

	start(): void {
		this.stop()
		this.silentMs = 0
		this.allowanceMs = 0
		this.localStep = false
		this.lastFfmpegStatus = ''
		const stepMs = Math.min(STEP_MS, this.timeoutMs)
		this.timer = setInterval(() => {
			if (this.localStep) return
			this.silentMs += stepMs
			if (this.silentMs < this.timeoutMs + this.allowanceMs) return
			this.stop()
			this.onStall()
		}, stepMs)
		this.timer.unref?.()
	}

	stop(): void {
		if (this.timer) clearInterval(this.timer)
		this.timer = null
	}

	observe(text: string): void {
		for (const raw of splitOutputLines(text)) {
			const line = raw.trim()
			if (line === '') continue
			const status = FFMPEG_STATUS.exec(line)
			if (status) {
				const progress = status.slice(1).join(' ')
				if (progress === this.lastFfmpegStatus) continue
				this.lastFfmpegStatus = progress
			}
			const event = parseYtDlpOutputLine(line)
			if (LOCAL_STEP.test(line)) this.localStep = true
			else if (DOWNLOAD_LINE.test(line) || event?.kind === 'download-progress') this.localStep = false
			this.silentMs = 0
			this.allowanceMs = event?.kind === 'sleep' ? event.seconds * 1000 : 0
		}
	}
}

// Runs yt-dlp with `signal`, watched while one of its processes is alive.
export async function runWithStallWatchdog(signal: YtDlpSignal, run: (signal: YtDlpSignal) => Promise<YtDlpResult>, timeoutMs = STALL_TIMEOUT_MS): Promise<YtDlpResult> {
	const stall = new AbortController()
	const watchdog = new TransferStallWatchdog(timeoutMs, () => {
		logger.warn('No data arrived; stopping the run', {silentSeconds: timeoutMs / 1000})
		stall.abort()
	})
	const watched =
		(forward: ((text: string) => void) | undefined) =>
		(text: string): void => {
			watchdog.observe(text)
			forward?.(text)
		}
	try {
		const result = await run({
			...signal,
			abortSignal: signal.abortSignal ? AbortSignal.any([signal.abortSignal, stall.signal]) : stall.signal,
			onSpawn: (proc, cwd) => {
				watchdog.start()
				proc.once('close', () => watchdog.stop())
				signal.onSpawn?.(proc, cwd)
			},
			onStdout: watched(signal.onStdout),
			onStderr: watched(signal.onStderr)
		})
		// The stop reads as a cancel. One the user made as well stays theirs.
		if (!stall.signal.aborted || result.kind !== 'exit-error' || signal.abortSignal?.aborted) return result
		return {...result, errorKind: 'network', rawError: `No data arrived for ${timeoutMs / 1000} seconds`}
	} finally {
		watchdog.stop()
	}
}
