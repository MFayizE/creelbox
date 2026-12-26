import {asksOnlyForPassword} from '@shared/ytdlp/loginHint.js'
import type {LocalizedError, ProbeError} from '@shared/types.js'
import {exploreSignInSiteFor} from '@renderer/store/exploreSignInSite.js'

export interface ErrorGuidance {
	/** What happened and what to do, in plain words. */
	message: string
	/** What yt-dlp said, unless `message` already shows it. */
	details: string | null
	/** The page to sign in on, when an Explore sign-in would help. */
	signInAddress: string | null
	/** Whether a cookies file would help. */
	cookies: boolean
	/** Whether the same link may work another time. */
	retry: boolean
}

export interface SignInMeans {
	/** Explore is hidden in Settings when false. */
	explore: boolean
	/** The engine uses an imported cookies file instead of Explore's sign-ins. */
	cookiesFile: boolean
}

const MESSAGES: Partial<Record<LocalizedError['kind'], string>> = {
	rateLimit: 'Too many requests for now. Wait a while (YouTube can take an hour), then try again.',
	ipBlock: 'The site blocks this connection. Try another network, such as mobile data instead of Wi-Fi.',
	unsupportedUrl: 'Creelbox can’t download from this link. Open the video itself, copy its link, and check that Creelbox supports the site.',
	unavailable: 'This is not available. It may have been removed, or the link may be wrong.',
	geoBlocked: 'This video is not available in your country.',
	drmProtected: 'This video is copy-protected (DRM), so it can’t be downloaded.',
	formatUnavailable: 'The chosen quality is not available for this video. Choose another one, or try again.',
	outOfDiskSpace: 'There is not enough free space on this phone. Free some up, then try again.',
	outputNotWritable: 'Creelbox can’t write to the save folder. Choose another one in Settings, then try again.',
	chunkTransferFailure: 'The transfer broke off. Check your connection, then try again.',
	mediaUrlRefused: 'The site refused to hand over the file. Try again.',
	network: 'Creelbox could not reach the site. Check your connection, then try again.'
}

const PRIVATE = /\bprivate (?:video|account)\b|\bis private\b/i
const MEMBERS_ONLY = /\bmembers[- ]only\b/i

/** Why an account would help, or null when it would not. */
function accountReason({kind, raw}: LocalizedError): string | null {
	const text = raw ?? ''
	if (asksOnlyForPassword(text)) return null
	if (kind === 'loginRequired' || kind === 'unavailable') {
		if (PRIVATE.test(text)) return 'This is private, so only an account that may see it can download it.'
		if (MEMBERS_ONLY.test(text)) return 'This is for members only, so only a member’s account can download it.'
	}
	if (kind === 'loginRequired') return 'The site wants you to sign in for this link.'
	if (kind === 'ageRestricted') return 'This video has an age limit, so the site wants you to sign in.'
	if (kind === 'botBlock') return 'The site takes this for automated traffic. Wait a few minutes and try again. If that does not help, sign in.'
	return null
}

export function errorGuidance(error: LocalizedError, url: string | null, means: SignInMeans): ErrorGuidance {
	const raw = error.raw?.trim() || 'Something went wrong, and yt-dlp gave no reason.'
	const retry = error.kind !== 'unsupportedUrl' && error.kind !== 'drmProtected' && !error.sourceItemMissing
	const reason = accountReason(error)
	if (reason !== null) {
		const site = exploreSignInSiteFor(url)
		// Explore's sign-ins are never used for YouTube, nor while a cookies file is.
		const signIn = site.kind === 'web' && means.explore && !means.cookiesFile ? site : null
		const how = means.cookiesFile ? 'Your cookies file did not give access: import a fresh one.' : signIn ? `Sign in to ${signIn.host} in Explore, then try again.` : 'Import a cookies file from a browser where you are signed in.'
		return {message: `${reason} ${how}`, details: raw, signInAddress: signIn?.address ?? null, cookies: true, retry}
	}
	if (error.kind === 'loginRequired') return {message: 'This site takes only a user name and password, which Creelbox can’t send.', details: raw, signInAddress: null, cookies: false, retry: false}
	const known = MESSAGES[error.kind]
	return {message: known ?? raw.replace(/^ERROR:\s*/, ''), details: known && error.kind !== 'outOfDiskSpace' ? raw : null, signInAddress: null, cookies: false, retry}
}

/** The reason a link check failed, or null when the user stopped it. */
export function probeFailure(error: ProbeError): LocalizedError | null {
	if (error.kind === 'ytdlp') return error.error
	return error.code === 'cancelled' ? null : {kind: 'unknown', raw: error.message}
}
