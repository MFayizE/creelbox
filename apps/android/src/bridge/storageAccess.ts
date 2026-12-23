import {CreelboxEngine} from './androidEnginePlugin.js'

/**
 * Asks for what saving to Downloads needs, and returns what to tell the user if
 * it is refused. Only Android 8 and 9 ever ask: later versions need nothing,
 * and neither does a save folder the user chose.
 */
export async function storageRefusal(treeUri: string | undefined): Promise<string | null> {
	if (treeUri) return null
	try {
		const {granted, permanentlyDenied} = await CreelboxEngine.requestStoragePermission()
		if (granted) return null
		return permanentlyDenied ? 'Creelbox cannot save to Downloads. Allow storage for Creelbox in Android Settings, then tap Resume, or choose a save folder in Settings.' : 'Creelbox cannot save to Downloads. Tap Resume and allow storage access, or choose a save folder in Settings.'
	} catch {
		// The engine checks again before it downloads.
		return null
	}
}
