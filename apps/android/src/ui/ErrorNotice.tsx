import type {ReactNode} from 'react'
import {AlertCircle, Compass, Cookie, RotateCcw} from 'lucide-react'
import type {LocalizedError} from '@shared/types.js'
import {errorGuidance, type SignInMeans} from './errorGuidance.js'

interface ErrorNoticeProps {
	error: LocalizedError
	/** The link that failed. */
	url: string | null
	means: SignInMeans
	title?: string
	onSignIn: (address: string) => void
	onCookies: () => void
	/** Left out where the screen has its own way to try again. */
	onRetry?: () => void
}

/** Draws the notice for the screen it is on. `close` takes that screen away before another one opens. */
export type RenderError = (error: LocalizedError, url: string | null, close: () => void, options?: {title?: string; onRetry?: () => void}) => ReactNode

/** Why something failed and what helps, with yt-dlp's own words one tap away. */
export function ErrorNotice({error, url, means, title, onSignIn, onCookies, onRetry}: ErrorNoticeProps): ReactNode {
	const {message, details, signInAddress, cookies, retry} = errorGuidance(error, url, means)
	const canRetry = retry && onRetry !== undefined
	return (
		<div className="cb-banner err" role="alert">
			{title ? (
				<div style={{display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700}}>
					<AlertCircle size={15} aria-hidden />
					<span>{title}</span>
				</div>
			) : null}
			<div style={{overflowWrap: 'anywhere'}}>{message}</div>
			{signInAddress !== null || cookies || canRetry ? (
				<div style={{display: 'flex', flexWrap: 'wrap', gap: '8px'}}>
					{signInAddress !== null ? (
						<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={() => onSignIn(signInAddress)}>
							<Compass size={14} aria-hidden />
							<span>Sign in in Explore</span>
						</button>
					) : null}
					{cookies ? (
						<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={onCookies}>
							<Cookie size={14} aria-hidden />
							<span>Cookie settings</span>
						</button>
					) : null}
					{canRetry ? (
						<button type="button" className="cb-btn-tonal cb-btn-sm" onClick={onRetry}>
							<RotateCcw size={14} aria-hidden />
							<span>Try again</span>
						</button>
					) : null}
				</div>
			) : null}
			{details !== null ? (
				<details>
					<summary style={{fontSize: '12px', color: 'var(--fg-2)'}}>Technical details</summary>
					<div className="cb-mono" style={{fontSize: '12px', marginTop: '6px', overflowWrap: 'anywhere', userSelect: 'text'}}>
						{details}
					</div>
				</details>
			) : null}
		</div>
	)
}
