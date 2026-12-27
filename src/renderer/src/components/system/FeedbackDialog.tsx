import {useEffect, useRef} from 'react'
import log from 'electron-log/renderer.js'
import {openTallyPopup} from '../../lib/tallyWidget.js'
import {generateId} from '../../store/helpers.js'
import {useAppStore} from '../../store/useAppStore.js'
import {feedbackFormId} from './feedbackForms.js'
import {buildFeedbackHiddenFields} from './feedbackSnapshot.js'
import {errorMessage} from '@shared/errorMessage.js'

const logger = log.scope('feedback')

interface FeedbackDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
}

export function FeedbackDialog({open, onOpenChange}: FeedbackDialogProps): null {
	const openingRef = useRef(false)

	useEffect(() => {
		if (!open || openingRef.current) return
		openingRef.current = true
		const state = useAppStore.getState()
		const formId = feedbackFormId(state.language)
		if (formId === '') {
			logger.info('No feedback form is configured in this build')
			openingRef.current = false
			onOpenChange(false)
			return
		}
		const reportId = generateId()
		logger.info('Opening Tally feedback popup', {reportId, source: 'footer'})

		void openTallyPopup(formId, {
			key: `creelbox-feedback-${reportId}`,
			layout: 'modal',
			width: 720,
			overlay: true,
			autoClose: 3000,
			hiddenFields: buildFeedbackHiddenFields({appMode: import.meta.env.MODE, appVersion: window.appVersion, language: state.language, platform: window.platform, queue: state.queue, reportId, runtime: window.runtimeInfo, settings: state.settings, wizardError: state.wizardError, wizardExtractor: state.wizardExtractor}),
			onSubmit: () => {
				void uploadDiagnostic(reportId)
			}
		})
			.catch(error => {
				logger.warn('Tally feedback popup failed to open', {reportId, message: errorMessage(error)})
			})
			.finally(() => {
				openingRef.current = false
				onOpenChange(false)
			})
	}, [onOpenChange, open])

	return null
}

async function uploadDiagnostic(reportId: string): Promise<void> {
	try {
		const result = await window.appApi.logs.uploadFeedbackDiagnostic({reportId})
		if (result.ok) {
			logger.info('Feedback diagnostic uploaded', {reportId, rawBytes: result.data.rawBytes, compressedBytes: result.data.compressedBytes, truncated: result.data.truncated})
			return
		}
		logger.warn('Feedback diagnostic upload failed', {reportId, message: result.error.message})
	} catch (error) {
		logger.warn('Feedback diagnostic upload failed', {reportId, message: errorMessage(error)})
	}
}
