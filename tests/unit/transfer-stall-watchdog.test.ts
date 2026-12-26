// @vitest-environment node

import {afterEach, beforeEach, describe, expect, it, vi} from 'vite-plus/test'
import {EventEmitter} from 'node:events'
import {runWithStallWatchdog, STALL_TIMEOUT_MS} from '@main/services/download/transferStallWatchdog.js'
import type {YtDlpResult, YtDlpSignal} from '@main/services/YtDlp.js'

// A run as YtDlp reports it: it hands over the process, passes its lines on, and
// ends as "Cancelled" once its abort signal stops the process tree.
const CANCELLED: YtDlpResult = {kind: 'exit-error', exitCode: -1, errorKind: 'unknown', rawError: 'Cancelled', stdout: 'out', stderr: 'err'}

function watch({signal = {}, timeoutMs}: {signal?: YtDlpSignal; timeoutMs?: number} = {}) {
	let seen: YtDlpSignal = {}
	let settle: (result: YtDlpResult) => void = () => undefined
	const stopped = vi.fn()
	const result = runWithStallWatchdog(
		signal,
		inner => {
			seen = inner
			inner.abortSignal?.addEventListener('abort', () => {
				stopped()
				settle(CANCELLED)
			})
			return new Promise<YtDlpResult>(resolve => (settle = resolve))
		},
		timeoutMs
	)
	const spawn = () => {
		const proc = new EventEmitter()
		seen.onSpawn?.(proc as never, undefined)
		return proc
	}
	return {result, stopped, spawn, say: (text: string) => seen.onStdout?.(text), warn: (text: string) => seen.onStderr?.(text), end: (value: YtDlpResult) => settle(value)}
}

const pass = (ms: number) => vi.advanceTimersByTimeAsync(ms)

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('a download that goes silent', () => {
	it('is stopped after the limit and reported as a connection failure', async () => {
		const run = watch()
		run.spawn()
		run.say('[download] Destination: a.mp4\n')
		await pass(STALL_TIMEOUT_MS - 5_000)
		expect(run.stopped).not.toHaveBeenCalled()
		await pass(5_000)
		expect(run.stopped).toHaveBeenCalledOnce()
		await expect(run.result).resolves.toEqual({kind: 'exit-error', exitCode: -1, errorKind: 'network', rawError: 'No data arrived for 120 seconds', stdout: 'out', stderr: 'err'})
	})

	it('takes another limit', async () => {
		const run = watch({timeoutMs: 1_000})
		run.spawn()
		await pass(1_000)
		await expect(run.result).resolves.toMatchObject({errorKind: 'network', rawError: 'No data arrived for 1 seconds'})
	})

	it('is found although ffmpeg repeats its status line with nothing new in it', async () => {
		const run = watch()
		run.spawn()
		for (let second = 0; second < STALL_TIMEOUT_MS / 1000; second += 5) {
			run.warn(`frame=  100 fps=1.0 q=-1.0 size=    2048kB time=00:00:04.00 bitrate=4194.3kbits/s speed=0.1x elapsed=0:01:${String(second % 60).padStart(2, '0')}.00\n`)
			await pass(5_000)
		}
		await pass(5_000)
		expect(run.stopped).toHaveBeenCalledOnce()
	})
})

describe('a download that is only slow', () => {
	it.each([
		['yt-dlp reports a little more', (i: number) => `[download] ${(i / 10).toFixed(1)}% of 4.00GiB at 1.00KiB/s\n`],
		['yt-dlp retries', (i: number) => `[download] Got error: timed out. Retrying (${i + 1}/20)...\n`],
		['ffmpeg writes a little more', (i: number) => `frame= ${i} fps=1.0 q=-1.0 size= ${i}kB time=00:00:0${i % 10}.00 bitrate=1kbits/s speed=0.1x\n`]
	])('runs on while %s', async (_name, line) => {
		const run = watch()
		run.spawn()
		for (let i = 0; i < 20; i++) {
			run.say(line(i))
			await pass(STALL_TIMEOUT_MS - 5_000)
		}
		expect(run.stopped).not.toHaveBeenCalled()
	})

	it('may sleep as long as yt-dlp said it would', async () => {
		const run = watch()
		run.spawn()
		run.say('[download] Sleeping 120.00 seconds as required by the site...\n')
		await pass(120_000 + STALL_TIMEOUT_MS - 5_000)
		expect(run.stopped).not.toHaveBeenCalled()
		await pass(5_000)
		expect(run.stopped).toHaveBeenCalledOnce()
	})

	it.each([
		'[Merger] Merging formats into "a.mkv"',
		'[ExtractAudio] Destination: a.mp3',
		'[FixupM3u8] Fixing MPEG-TS in MP4 container of "a.mp4"',
		'[VideoRemuxer] Remuxing video from webm to mp4; Destination: a.mp4',
		'[ModifyChapters] Re-encoding "a.mp4" with appropriate keyframes',
		'[MoveFiles] Moving file "a" to "b"'
	])('may work on local files for an hour: %s', async line => {
		const run = watch()
		run.spawn()
		run.say(`${line}\n`)
		await pass(60 * 60_000)
		expect(run.stopped).not.toHaveBeenCalled()
	})

	it('is watched again when it downloads again after a local step', async () => {
		const run = watch()
		run.spawn()
		run.say('[Merger] Merging formats into "a.mkv"\n')
		await pass(10 * 60_000)
		run.say('[download] Destination: b.mp4\n')
		await pass(STALL_TIMEOUT_MS)
		expect(run.stopped).toHaveBeenCalledOnce()
	})
})

describe('what is not a stall', () => {
	it('waiting before a process runs, or between two of them', async () => {
		const run = watch()
		await pass(10 * 60_000)
		const proc = run.spawn()
		proc.emit('close', 1)
		await pass(10 * 60_000)
		expect(run.stopped).not.toHaveBeenCalled()
		run.spawn()
		await pass(STALL_TIMEOUT_MS)
		expect(run.stopped).toHaveBeenCalledOnce()
	})

	it('a user who cancels: the result stays the cancelled one', async () => {
		const user = new AbortController()
		const run = watch({signal: {abortSignal: user.signal}})
		run.spawn()
		user.abort()
		await expect(run.result).resolves.toBe(CANCELLED)
	})

	it('a run that ended: its result is untouched, and no timer stays behind', async () => {
		const run = watch()
		run.spawn()
		const done: YtDlpResult = {kind: 'success', stdout: '', stderr: '', usedExtractorFallback: false}
		run.end(done)
		await expect(run.result).resolves.toBe(done)
		expect(vi.getTimerCount()).toBe(0)
	})

	it('passes every line on to the phase', () => {
		const onStdout = vi.fn()
		const onStderr = vi.fn()
		const run = watch({signal: {onStdout, onStderr}})
		run.spawn()
		run.say('one\n')
		run.warn('two\n')
		expect(onStdout.mock.calls).toEqual([['one\n']])
		expect(onStderr.mock.calls).toEqual([['two\n']])
	})
})
