// Packaged production builds ignore developer/override env switches (M-210).
export interface DevSwitches {
	isMockBackend: boolean
	rendererUrl: string | undefined
	smokeUrl: string | undefined
}

function nonEmptyEnv(value: string | undefined): string | undefined {
	return value !== undefined && value.length > 0 ? value : undefined
}

export function readDevSwitches(env: NodeJS.ProcessEnv, isPackaged: boolean): DevSwitches {
	if (isPackaged) {
		return {isMockBackend: false, rendererUrl: undefined, smokeUrl: undefined}
	}
	return {isMockBackend: env.MOCK_BACKEND === '1', rendererUrl: nonEmptyEnv(env.ELECTRON_RENDERER_URL), smokeUrl: nonEmptyEnv(env.CREELBOX_SMOKE_URL)}
}
