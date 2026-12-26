import log from 'electron-log/main.js'
import {IPC_CHANNELS} from '@shared/ipc.js'
import type {WizardStepSnapshot} from '@shared/types.js'
import {handleOn} from './utils.js'

const logger = log.scope('wizard')
const MAX_STEP_LABEL_LENGTH = 64
const MAX_SNAPSHOT_JSON_LENGTH = 4096

function isWizardStepSnapshot(value: unknown): value is WizardStepSnapshot {
	if (!value || typeof value !== 'object') return false
	const v = value as Record<string, unknown>
	return typeof v.transition === 'string' && v.transition.length <= MAX_STEP_LABEL_LENGTH && typeof v.fromStep === 'string' && v.fromStep.length <= MAX_STEP_LABEL_LENGTH && typeof v.toStep === 'string' && v.toStep.length <= MAX_STEP_LABEL_LENGTH && typeof v.snapshot === 'object' && v.snapshot !== null
}

function boundedSnapshot(snapshot: WizardStepSnapshot['snapshot']): unknown {
	try {
		const serialized = JSON.stringify(snapshot)
		if (serialized.length <= MAX_SNAPSHOT_JSON_LENGTH) return snapshot
		return {truncated: true, bytes: serialized.length}
	} catch {
		return {truncated: true}
	}
}

export function registerDiagnosticsHandlers(): void {
	handleOn(IPC_CHANNELS.diagnosticsLogWizardStep, (_event, payload: unknown) => {
		if (!isWizardStepSnapshot(payload)) return
		logger.info('step', {transition: payload.transition, from: payload.fromStep, to: payload.toStep, snapshot: boundedSnapshot(payload.snapshot)})
	})
}
