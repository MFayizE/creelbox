import type {CreelboxEnginePlugin} from '../src/bridge/androidEnginePlugin.js'

/** Typed test stand-in for `CreelboxEnginePlugin` that throws when an unconfigured method is called. */
export function createFakeEngine(overrides: Partial<CreelboxEnginePlugin> = {}): CreelboxEnginePlugin {
	const configured = new Map<PropertyKey, unknown>(Object.entries(overrides))
	return new Proxy({} as CreelboxEnginePlugin, {
		get(_target, prop) {
			if (configured.has(prop)) return configured.get(prop)
			const name = String(prop)
			if (name === 'then') return undefined
			return () => {
				throw new Error(`CreelboxEngine.${name} is not configured in createFakeEngine()`)
			}
		}
	})
}
