import {useMemo, type ReactNode} from 'react'
import {useTranslation} from 'react-i18next'
import {videoCodecFilterSchema, type VideoCodecFilter} from '@shared/schemas.js'
import type {FormatSelectionView, VideoFormatRow, VideoLine} from '../../../store/formatSelectionView.js'
import {Button} from '../../ui/button.js'
import {ToggleGroup, ToggleGroupItem} from '../../ui/toggle-group.js'
import {SectionLabel} from '../../shared/SectionLabel.js'
import {Hint} from '../../shared/Hint.js'
import {FormatLineName, MarkerIcon, ProfileDot} from './FormatLine.js'
import {FormatTable, type FormatTableColumn, type FormatTableRow} from './FormatTable.js'

interface VideoColumnProps {
	view: FormatSelectionView['video']
	selectedVideoFormatId: string
	onSelect: (formatId: string) => void
	onFilter: (filter: VideoCodecFilter) => void
}

// Every fact about the stream, for its spoken name.
function streamName(line: VideoLine, row: VideoFormatRow, profileLabel: string | null): string {
	const resolution = line.alias ? `${line.name} ${line.alias}` : line.name
	return [resolution, row.codec, row.ext, row.fps ? `${row.fps} fps` : null, row.range, ...row.markers.map(view => view.label), row.bitrate, row.size, profileLabel].flatMap(part => (part ? [part] : [])).join(' · ')
}

// One row per stream: resolution, codec, frame rate, size and bitrate each get
// a column, so two streams are compared by reading down rather than by hovering
// a chip. Dynamic range is a column only when the video has more than one --
// an SDR-only video would otherwise spend a column saying SDR all the way down.
export function VideoColumn({view, selectedVideoFormatId, onSelect, onFilter}: VideoColumnProps): ReactNode {
	const {t} = useTranslation()
	const profileLabel = t(view.profilePickIsFallback ? 'wizard.formats.profile.closestTag' : 'wizard.formats.profile.tag')
	// A column earns its width only when a stream fills it: an SDR-only video
	// would otherwise spend one saying SDR all the way down, and a site that
	// reports no bitrates would spend one on a column of dashes.
	const has = (pick: (row: VideoFormatRow) => unknown): boolean => view.lines.some(line => line.variants.some(row => pick(row) !== null && pick(row) !== undefined))
	const showRange = view.ranges.length > 1
	const showFps = has(row => row.fps)
	const showBitrate = has(row => row.bitrate)
	const showSize = has(row => row.size)

	const columns = useMemo((): FormatTableColumn[] => {
		const base: FormatTableColumn[] = [
			{key: 'resolution', label: t('wizard.formats.table.resolution')},
			{key: 'codec', label: t('wizard.formats.table.codec')}
		]
		if (showFps) base.push({key: 'fps', label: t('wizard.formats.table.fps'), numeric: true})
		if (showRange) base.push({key: 'range', label: t('wizard.formats.table.range')})
		if (showSize) base.push({key: 'size', label: t('wizard.formats.table.size'), numeric: true})
		if (showBitrate) base.push({key: 'bitrate', label: t('wizard.formats.table.bitrate'), numeric: true})
		base.push({key: 'notes', label: t('wizard.formats.table.notes')})
		return base
	}, [showBitrate, showFps, showRange, showSize, t])

	// The lines hold the streams in the order the list shows them; a line's name
	// is said once per stream here, because a table row has to stand on its own.
	const rows = useMemo(
		(): FormatTableRow[] =>
			view.lines.flatMap(line =>
				line.variants.map(row => ({
					value: row.formatId,
					name: streamName(line, row, row.isProfilePick ? profileLabel : null),
					cells: {
						resolution: row.hint ? (
							<Hint label={row.hint}>
								<Button type="button" variant="ghost" size="inline" className="cursor-help text-start font-normal hover:bg-transparent">
									<FormatLineName name={line.name} alias={line.alias} />
								</Button>
							</Hint>
						) : (
							<FormatLineName name={line.name} alias={line.alias} />
						),
						codec: <span className="font-medium">{row.codec ?? row.ext}</span>,
						fps: row.fps ?? <span className="text-subtle-foreground">—</span>,
						range: <span className="text-subtle-foreground">{row.range}</span>,
						size: row.size ?? <span className="text-subtle-foreground">—</span>,
						bitrate: row.bitrate ?? <span className="text-subtle-foreground">—</span>,
						notes: (
							<span className="flex items-center gap-2 text-caption text-subtle-foreground">
								{row.markers.map(marker => (
									<MarkerIcon key={marker.marker} {...marker} />
								))}
								{row.hasAudio && view.mixedAudio ? <span>{t('wizard.formats.withAudio')}</span> : null}
								{row.isProfilePick ? (
									<Hint label={profileLabel}>
										<Button type="button" variant="ghost" size="inline" aria-label={profileLabel} className="cursor-help hover:bg-transparent">
											<ProfileDot className="transition profile-why:scale-150 profile-why:ring-4 profile-why:ring-primary/40" />
										</Button>
									</Hint>
								) : null}
							</span>
						)
					}
				}))
			),
		[profileLabel, t, view.lines, view.mixedAudio]
	)

	return (
		<div className="flex min-w-0 flex-col" data-testid="video-column">
			{/* Same height as the Audio header, which may hold the language picker, so both lists start level. */}
			<div className="mb-1.5 flex min-h-8 flex-wrap items-center gap-x-4 gap-y-1.5">
				<SectionLabel>{t('wizard.formats.video')}</SectionLabel>
				{/* A remembered codec this video lacks shows every codec; the setting keeps it for the next video. */}
				{view.codecs.length >= 2 ? (
					<ToggleGroup
						size="sm"
						variant="outline"
						aria-label={t('wizard.formats.codecFilter.label')}
						value={[view.codecFilter ?? 'all']}
						onValueChange={value => {
							const filter = videoCodecFilterSchema.safeParse(value[0])
							if (filter.success) onFilter(filter.data)
						}}
						disabled={view.disabled}
					>
						<ToggleGroupItem value="all">{t('wizard.formats.codecFilter.all')}</ToggleGroupItem>
						{view.codecs.map(codec => (
							<ToggleGroupItem key={codec} value={codec}>
								{codec}
							</ToggleGroupItem>
						))}
					</ToggleGroup>
				) : null}
			</div>

			<FormatTable label={t('wizard.formats.video')} chooseLabel={t('wizard.formats.table.choose')} columns={columns} rows={rows} value={selectedVideoFormatId} onValueChange={onSelect} disabled={view.disabled} testId="video-table" />
		</div>
	)
}
