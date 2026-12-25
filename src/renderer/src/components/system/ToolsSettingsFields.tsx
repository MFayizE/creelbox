import {useCallback, useEffect, useState, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import type {ToolsInfo, ToolStatus} from '@shared/api.js'
import {Button} from '../ui/button.js'
import {Field, FieldContent, FieldDescription, FieldTitle} from '../ui/field.js'
import {SettingsGroup} from '../settings/SettingsGroup.js'
import {queueRawSettingsPatch} from '../../store/systemSlice.js'

const TOOL_ENTRIES = [
	{key: 'ytDlp', label: 'yt-dlp'},
	{key: 'ffmpeg', label: 'FFmpeg'}
] as const

export function ToolsSettingsFields(): ReactNode {
	const {t} = useTranslation()
	const [tools, setTools] = useState<ToolsInfo | null>(null)
	const [resetting, setResetting] = useState<'ytDlp' | 'ffmpeg' | null>(null)

	const refresh = useCallback(async () => {
		if (!window.appApi?.app?.getToolsInfo) return
		const res = await window.appApi.app.getToolsInfo()
		if (res.ok) setTools(res.data)
	}, [])

	useEffect(() => {
		if (!window.appApi?.app?.getToolsInfo) return
		let cancelled = false
		void window.appApi.app.getToolsInfo().then(res => {
			if (!cancelled && res.ok) setTools(res.data)
		})
		return () => {
			cancelled = true
		}
	}, [])

	const handleReset = async (entry: (typeof TOOL_ENTRIES)[number]): Promise<void> => {
		setResetting(entry.key)
		try {
			const updated = await queueRawSettingsPatch({common: {binaryOverrides: {[entry.key]: undefined}}})
			if (updated.ok) {
				await window.appApi.app.warmUp({force: true})
				await refresh()
			}
		} finally {
			setResetting(null)
		}
	}

	const sourceLabel = (status: ToolStatus): string => {
		switch (status.source) {
			case 'managed':
				return t('settings.tools.source.managed')
			case 'system':
				return t('settings.tools.source.system')
			case 'custom':
				return t('settings.tools.source.custom')
			case 'env':
				return t('settings.tools.source.env')
			case 'unknown':
				return t('settings.tools.source.unknown')
		}
	}

	const describe = (status: ToolStatus): string => {
		const parts = [sourceLabel(status)]
		if (status.version) parts.push(status.version)
		if (status.customPath) parts.push(status.customPath)
		return parts.join(' · ')
	}

	return (
		<SettingsGroup heading={t('settings.tools.heading')} testId="tools-settings-group">
			{TOOL_ENTRIES.map(entry => {
				const status = tools?.[entry.key] ?? null
				return (
					<Field key={entry.key} orientation="horizontal" className="items-center justify-between gap-3" data-testid={`setting-tool-${entry.key}`}>
						<FieldContent>
							<FieldTitle>{entry.label}</FieldTitle>
							<FieldDescription>{status ? describe(status) : t('settings.tools.source.unknown')}</FieldDescription>
						</FieldContent>
						{status?.customPath ? (
							<Button type="button" variant="outline" size="sm" disabled={resetting === entry.key} onClick={() => void handleReset(entry)} data-testid={`btn-reset-tool-${entry.key}`}>
								{t('settings.tools.resetDefault')}
							</Button>
						) : null}
					</Field>
				)
			})}
		</SettingsGroup>
	)
}
