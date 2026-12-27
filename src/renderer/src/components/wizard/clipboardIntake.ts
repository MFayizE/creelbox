export type CopiedLinkAction = {kind: 'none'} | {kind: 'fill'; url: string} | {kind: 'replace'; url: string}

export interface CopiedLinkContext {
	downloadTabActive: boolean
	formatsLoading: boolean
}

// One rule: on the idle Download tab, a copied link goes into the URL field.
// A link being looked up, or another tab, makes it wait;
// the latest copied link is taken afterwards.
export function canApplyCopiedLink({downloadTabActive, formatsLoading}: CopiedLinkContext): boolean {
	return downloadTabActive && !formatsLoading
}

// A field with something in it is not overwritten: the link is handed back as
// a replacement for the deck to offer.
export function resolveCopiedLink(link: string, currentUrl: string): CopiedLinkAction {
	const current = currentUrl.trim()
	if (current === link) return {kind: 'none'}
	return current ? {kind: 'replace', url: link} : {kind: 'fill', url: link}
}
