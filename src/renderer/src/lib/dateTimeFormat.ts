// Dates follow the language chosen in the app. While the system speaks the same
// one, its region decides the form: "en" on a British system is "en-GB".
export function dateLocale(language: string, systemLocales: readonly string[] = navigator.languages): string {
	const spoken = (locale: string): string => locale.split('-', 1)[0] ?? locale
	return systemLocales.find(locale => spoken(locale) === spoken(language)) ?? language
}

// Building a formatter is slow and a table holds many dates, so they share one.
// A formatter fixes its language and time zone when built: it is built again
// when either moves, so a time zone change on the road shows at once.
let shared: {locale: string; utcOffset: number; formatter: Intl.DateTimeFormat} | null = null

function sharedFormatter(language: string): Intl.DateTimeFormat {
	const locale = dateLocale(language)
	const utcOffset = new Date().getTimezoneOffset()
	if (shared?.locale !== locale || shared.utcOffset !== utcOffset) shared = {locale, utcOffset, formatter: new Intl.DateTimeFormat(locale, {dateStyle: 'medium', timeStyle: 'short'})}
	return shared.formatter
}

// Null for a date that is missing or unreadable.
export function formatDateTime(value: string | null | undefined, language: string): string | null {
	if (!value) return null
	const date = new Date(value)
	return Number.isNaN(date.getTime()) ? null : sharedFormatter(language).format(date)
}
