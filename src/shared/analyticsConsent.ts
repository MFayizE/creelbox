import type {CommonSettings} from './types.js'

// Only an explicit yes counts: a choice that is missing for any reason is a no.
export function hasAnalyticsConsent(common: Pick<CommonSettings, 'analyticsEnabled'> | undefined): boolean {
	return common?.analyticsEnabled === true
}
