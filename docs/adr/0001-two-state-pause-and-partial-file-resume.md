# Pause has two states, and interrupted jobs resume from partial files

A paused or interrupted job must be able to continue rather than restart, even
across an app restart, so we distinguish a **held pause** (the job never started
— resuming simply lets it begin) from an **active pause** (the job was already
downloading — resuming re-spawns the downloader pointed at the same partial
files). The link back to those files is persisted on the queue item, so resume
survives a full quit.

We accept the added state-machine and persistence complexity because the
alternative — discarding partial progress on every interruption — is a poor
experience for large or rate-limited downloads.

## Consequences

Automatic retry after a *failure* (as opposed to a user pause) reuses the same
partial-file mechanism, but only for failures where resuming is actually safe:
transient transfer, network, rate-limit, post-process, and out-of-disk errors.
Other failure kinds start fresh, because resuming them would reuse a corrupt or
meaningless partial state.

A running download records its `tempDir` as soon as it is created so a hard
crash or forced kill keeps the partial folder when the row is demoted to
`pending` on restart. A supplied partial folder is preserved across early
resumable failures (even before new bytes arrive on that attempt), disk-space
preflight subtracts bytes already inside `tempDir`, and cancel/remove/cancelAll
clean `item.tempDir ?? item.resumeContext?.tempDir` within `outputDir`.

Android follows the same partial-file policy inside its app-private staging
folder: resumable failures keep staged tracks (and offline network drops hold
the row until connectivity returns), while cancel, remove, completion, and
non-resumable failures delete the job folder within the staging root. Raw
adaptive tracks are deleted immediately after muxing succeeds (cutting peak
space from 3× to 2×), and pre-flight free-space checks subtract already-staged
bytes before starting or saving.

Desktop queue persistence writes `queue.json` asynchronously and atomically
(serialized with non-blocking retries on transient `EBUSY`/`EPERM`/`EACCES`
file locks). Critical lifecycle mutations (`add`, `remove`, `undoRemove`,
`clear*`, `pause`, `cancel`, `completed`, `failed`, and quit flush) persist
immediately; high-frequency metadata patches (`titleBackfill`, `tempDir`,
`artifact:disk-check`) coalesce with a 250 ms debounce and 1,000 ms maxWait.
