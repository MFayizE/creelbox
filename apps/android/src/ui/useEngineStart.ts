import {useEffect, useState} from 'react'
import {findAppUpdateDaily} from '../bridge/appUpdate.js'
import {findEngineUpdateDaily} from '../bridge/engineUpdate.js'

export type SplashPhase = 'boot' | 'engine' | 'done' | 'hidden'

/** Starts the downloader behind the splash, and looks for new versions once a day. */
export function useEngineStart({showToast, showWarning}: {showToast: (msg: string) => void; showWarning: (msg: string) => void}): {splashPhase: SplashPhase; ytDlpVersion: string} {
	const [splashPhase, setSplashPhase] = useState<SplashPhase>('boot')
	const [ytDlpVersion, setYtDlpVersion] = useState('loading…')

	useEffect(() => {
		let closed = false
		const endSplash = (): void => setSplashPhase(phase => (phase === 'hidden' ? phase : 'done'))
		const engineTimer = window.setTimeout(() => setSplashPhase(phase => (phase === 'boot' ? 'engine' : phase)), 260)
		// The app can be used while a slow phone still starts the downloader.
		const safetyTimer = window.setTimeout(endSplash, 2400)

		void window.appApi.app.warmUp().then(res => {
			if (closed) return
			if (res.ok) {
				const version = res.data.dependencies['yt-dlp'].versionOutput
				if (version) setYtDlpVersion(version)
			} else {
				setYtDlpVersion('not started')
				showWarning('The downloader did not start. Close Creelbox and open it again.')
			}
			endSplash()
			void findEngineUpdateDaily().then(version => {
				if (version) showToast(`yt-dlp ${version} is available in Settings`)
			})
		})
		void findAppUpdateDaily()

		return () => {
			closed = true
			window.clearTimeout(engineTimer)
			window.clearTimeout(safetyTimer)
		}
	}, [showToast, showWarning])

	// The splash is taken away once it has faded out.
	useEffect(() => {
		if (splashPhase !== 'done') return
		const timer = window.setTimeout(() => setSplashPhase('hidden'), 380)
		return () => window.clearTimeout(timer)
	}, [splashPhase])

	return {splashPhase, ytDlpVersion}
}
