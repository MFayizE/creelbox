const seconds = (ms: number): string => `${Math.round(ms / 1000)} s`

/** Waits between the tries of a download from GitHub: long enough for a short outage, short enough for a person to sit through. */
export const DOWNLOAD_RETRY_WAITS_MS: readonly number[] = [5_000, 15_000, 45_000]

/** Runs `action` until it succeeds, once more than there are waits. The last failure is the one that is thrown. */
export async function retrying(label: string, action: () => Promise<void>, waitsMs: readonly number[] = DOWNLOAD_RETRY_WAITS_MS): Promise<void> {
	for (const [index, wait] of waitsMs.entries()) {
		try {
			return await action()
		} catch (error) {
			console.log(`  ${label} failed (${index + 1} of ${waitsMs.length + 1}): ${error instanceof Error ? error.message : String(error)}. Trying again in ${seconds(wait)}.`)
			await new Promise(resolve => setTimeout(resolve, wait))
		}
	}
	await action()
}
