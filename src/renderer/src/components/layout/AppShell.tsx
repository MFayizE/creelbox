import type {ReactNode} from 'react'
import {ConsoleRail, QueueTabFirstRunCue} from './ConsoleRail.js'
import {AndroidTopBar} from './AndroidTopBar.js'
import {AndroidBottomNav} from './AndroidBottomNav.js'
import {StatusStrip} from './StatusStrip.js'
import {useProfilesTabRoute, useQueueTabSummary, useQueueTabTip} from '../wizard/homeTabRoute.js'
import {useAppStore} from '../../store/useAppStore.js'
import {FeedbackNudge} from '../system/FeedbackNudge.js'
import {useTranslation} from 'react-i18next'
import {browserMockScenarioId} from '../../lib/browserMockScenario.js'
import {isAndroidHost} from '../../lib/platform.js'

// The Console chassis: a rail down the edge and a work column beside it, with
// the status strip across the foot of that column. Every screen is this shell
// plus a work area, exactly as the prototype has it.
//
// The rail and the strip live here rather than inside a screen for one reason:
// before this, the rail was a TabsList owned by the download home, so starting
// a download unmounted it and the app lost its navigation at precisely the
// moment there was somewhere to navigate back to.
//
// `min-h-0` on the column and on the work area is what lets a screen pin its
// own top bar and scroll only the middle; without it the column grows to fit
// its contents and the strip is pushed off the bottom of the window.

export function AppShell({children, showNudge = false}: {children: ReactNode; showNudge?: boolean}): ReactNode {
	const {activeTab, exploreEnabled} = useProfilesTabRoute()
	const {queueCount, attentionCount, queueIsActive} = useQueueTabSummary()
	const initialBrowserMockScenario = browserMockScenarioId()
	const {queueTabTipVisible, dismissQueueTabTip} = useQueueTabTip({activeTab, initialBrowserMockScenario})
	const exploreNoticeSeen = useAppStore(state => state.settings?.common?.exploreNoticeSeen === true)
	const focusMode = useAppStore(state => state.exploreFocusMode)
	const android = isAndroidHost()
	const {t} = useTranslation()

	return (
		<div className="flex min-h-0 w-full flex-1 flex-col-reverse sm:flex-row" data-testid="app-shell">
			{/* Cinema focus gives the page the rail's width back. The rail is taken
			    out of the layout rather than hidden, so the Explore view measures the
			    room it actually has. */}
			{focusMode ? null : android ? (
				<>
					<AndroidBottomNav activeTab={activeTab} exploreEnabled={exploreEnabled} queueCount={queueCount} attentionCount={attentionCount} />
					<div className="hidden min-h-0 sm:flex">
						<ConsoleRail
							activeTab={activeTab}
							exploreEnabled={exploreEnabled}
							exploreNoticeSeen={exploreNoticeSeen}
							queueCount={queueCount}
							attentionCount={attentionCount}
							queueIsActive={queueIsActive}
							settingsNudging={showNudge}
							settingsCue={showNudge ? <FeedbackNudge visible message={t('app.feedbackNudge')} /> : null}
							queueCue={queueTabTipVisible ? <QueueTabFirstRunCue persistent={initialBrowserMockScenario === 'queue-tab-tip'} onDismiss={dismissQueueTabTip} /> : null}
						/>
					</div>
				</>
			) : (
				<ConsoleRail
					activeTab={activeTab}
					exploreEnabled={exploreEnabled}
					exploreNoticeSeen={exploreNoticeSeen}
					queueCount={queueCount}
					attentionCount={attentionCount}
					queueIsActive={queueIsActive}
					settingsNudging={showNudge}
					settingsCue={showNudge ? <FeedbackNudge visible message={t('app.feedbackNudge')} /> : null}
					queueCue={queueTabTipVisible ? <QueueTabFirstRunCue persistent={initialBrowserMockScenario === 'queue-tab-tip'} onDismiss={dismissQueueTabTip} /> : null}
				/>
			)}
			<div className="console-canvas flex min-h-0 min-w-0 flex-1 flex-col" data-testid="console-work">
				{android ? <AndroidTopBar activeTab={activeTab} /> : null}
				<main className="flex min-h-0 min-w-0 flex-1 flex-col" data-testid="console-work-area">
					{children}
				</main>
				<StatusStrip className={android ? 'hidden sm:flex' : undefined} />
			</div>
		</div>
	)
}
