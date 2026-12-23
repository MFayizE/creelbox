const SEARCH_ADDRESS = {DuckDuckGo: 'https://duckduckgo.com/?q=', Brave: 'https://search.brave.com/search?q=', Google: 'https://www.google.com/search?q=', YouTube: 'https://m.youtube.com/results?search_query='} as const

export type SearchEngine = keyof typeof SEARCH_ADDRESS
export const SEARCH_ENGINES = Object.keys(SEARCH_ADDRESS) as SearchEngine[]

export function searchAddress(engine: SearchEngine, words: string): string {
	return SEARCH_ADDRESS[engine] + encodeURIComponent(words)
}
