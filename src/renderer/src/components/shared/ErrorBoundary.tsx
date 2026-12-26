import {Component, type ErrorInfo, type ReactNode} from 'react'
import {Button} from '../ui/button.js'

export interface ErrorBoundaryProps {
	children: ReactNode
	scope?: 'app' | 'tab'
	title?: string
	description?: string
	onReload?: () => void
	onSaveDiagnostics?: () => void
}

interface ErrorBoundaryState {
	hasError: boolean
}

/**
 * Contains unexpected React render errors so a single broken tab does not blank
 * the entire window, while offering Reload and optional Save diagnostics actions.
 * Shared by desktop and Android.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
	override state: ErrorBoundaryState = {hasError: false}

	static getDerivedStateFromError(): ErrorBoundaryState {
		return {hasError: true}
	}

	override componentDidCatch(error: Error, info: ErrorInfo): void {
		console.error('[ErrorBoundary]', this.props.scope ?? 'app', error, info.componentStack)
	}

	private readonly handleReload = (): void => {
		if (this.props.onReload) {
			this.props.onReload()
			return
		}
		window.location.reload()
	}

	private readonly handleRetry = (): void => {
		this.setState({hasError: false})
	}

	override render(): ReactNode {
		if (!this.state.hasError) return this.props.children

		const isTab = this.props.scope === 'tab'
		const title = this.props.title ?? (isTab ? 'This view ran into a problem' : 'Something went wrong')
		const description = this.props.description ?? (isTab ? 'You can switch to another tab, try again, or reload Creelbox.' : 'Creelbox encountered an unexpected error. You can reload the app or save diagnostics.')

		return (
			<div className="flex min-h-48 flex-1 flex-col items-center justify-center gap-3 p-6 text-center" role="alert" data-testid="error-boundary-fallback">
				<h2 className="text-base font-semibold text-foreground">{title}</h2>
				<p className="max-w-md text-sm text-muted-foreground">{description}</p>
				<div className="flex flex-wrap items-center justify-center gap-2 pt-1">
					{isTab ? (
						<Button type="button" variant="outline" size="sm" onClick={this.handleRetry}>
							Try again
						</Button>
					) : null}
					<Button type="button" variant="outline" size="sm" onClick={this.handleReload}>
						Reload
					</Button>
					{this.props.onSaveDiagnostics ? (
						<Button type="button" variant="outline" size="sm" onClick={this.props.onSaveDiagnostics}>
							Save diagnostics
						</Button>
					) : null}
				</div>
			</div>
		)
	}
}
