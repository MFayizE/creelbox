/** What was asked for. The site may only have a lower resolution, or another codec. */
export function formatName({audioOnly, tier, opt}: {audioOnly: boolean; tier: string; opt: 'best' | 'tv'}): string {
	if (audioOnly) return 'Audio only'
	return `${tier === 'best' ? 'Best quality' : `Up to ${tier}p`} · ${codecName(opt)}`
}

export const codecName = (opt: 'best' | 'tv'): string => (opt === 'tv' ? 'MP4 · H.264' : 'AV1 · VP9')
