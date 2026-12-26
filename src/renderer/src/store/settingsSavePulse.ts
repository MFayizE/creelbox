// Pub/sub tick fired strictly after a settings write succeeds in main (M-283),
// so the "Saved ✓" confirmation never flashes on a failed or rolled-back save.
const listeners = new Set<() => void>()

export function markSettingsSaved(): void {
	for (const listener of listeners) listener()
}

export function subscribeSettingsSaved(listener: () => void): () => void {
	listeners.add(listener)
	return () => {
		listeners.delete(listener)
	}
}
