import type {ProbeError} from '@shared/types.js'
import {formatProbeError} from '../helpers.js'
import type {PlaylistScopeFailure} from '../types.js'

export function playlistScopeFailure(error: ProbeError): PlaylistScopeFailure {
	if (error.kind === 'other' && error.code === 'playlist_empty') return {kind: 'no-match'}
	return {kind: 'failed', message: formatProbeError(error)}
}

export function thrownPlaylistScopeFailure(error: unknown): PlaylistScopeFailure {
	return {kind: 'failed', message: error instanceof Error ? error.message : typeof error === 'string' ? error : ''}
}
