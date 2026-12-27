import {describe, expect, it} from 'vite-plus/test'
import {pinnedProfileOptions, PINNED_PROFILE_SLOTS, togglePinnedProfile} from '@renderer/components/wizard/pinnedProfiles.js'
import type {ProfilePickerOption} from '@renderer/components/wizard/profilePickerOptions.js'
import type {DownloadProfilesPrefs} from '@shared/types.js'

function option(id: string, hidden = false): ProfilePickerOption {
	return {profile: {id, enabled: !hidden} as ProfilePickerOption['profile'], ref: {kind: 'builtin', id}, origin: {kind: 'builtin', overridden: false}, current: false, hidden}
}

const OPTIONS = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map(id => option(id))

function prefs(pinned?: string[]): DownloadProfilesPrefs {
	return {active: {kind: 'builtin', id: 'a'}, custom: [], overrides: [], enabledOverrides: {}, pinned}
}

describe('pinned profiles', () => {
	it('falls back to the first few profiles when nothing is pinned', () => {
		expect(pinnedProfileOptions(prefs(), OPTIONS).map(o => o.profile.id)).toEqual(['a', 'b', 'c', 'd', 'e'])
		expect(pinnedProfileOptions(undefined, OPTIONS)).toHaveLength(PINNED_PROFILE_SLOTS)
	})

	it('shows the pins in the order they were pinned', () => {
		expect(pinnedProfileOptions(prefs(['c', 'a']), OPTIONS).map(o => o.profile.id)).toEqual(['c', 'a'])
	})

	it('drops a pin whose profile is gone or hidden, without leaving a hole', () => {
		const withHidden = [option('a'), option('b', true), option('c')]
		expect(pinnedProfileOptions(prefs(['a', 'b', 'zz', 'c']), withHidden).map(o => o.profile.id)).toEqual(['a', 'c'])
	})

	it('keeps a pin past the strip, so removing an earlier one brings it up', () => {
		const pinned = togglePinnedProfile(prefs(['a', 'b', 'c', 'd', 'e']), 'f', [])
		expect(pinned).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])
		expect(pinnedProfileOptions(prefs(pinned), OPTIONS).map(o => o.profile.id)).toEqual(['a', 'b', 'c', 'd', 'e'])
		expect(pinnedProfileOptions(prefs(togglePinnedProfile(prefs(pinned), 'b', [])), OPTIONS).map(o => o.profile.id)).toEqual(['a', 'c', 'd', 'e', 'f'])
	})

	it('starts the first pin from what the screen was already showing', () => {
		// Unpinning one of the fallback five must leave the other four, not wipe
		// the strip: the fallback is what the user sees, so it is what they edit.
		expect(togglePinnedProfile(prefs(), 'b', ['a', 'b', 'c', 'd', 'e'])).toEqual(['a', 'c', 'd', 'e'])
	})
})
