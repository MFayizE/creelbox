// Whether the app runs without Chromium's OS sandbox, which some Linux systems
// do not allow. The two signs are independent: our launcher (build/afterPack.mjs)
// sets the variable and the switch, the AppImage starter adds only the switch.
export function isOsSandboxMissing(env: {CREELBOX_NO_SANDBOX?: string | undefined}, commandLine: {hasSwitch: (name: string) => boolean}): boolean {
	return env.CREELBOX_NO_SANDBOX === '1' || commandLine.hasSwitch('no-sandbox')
}
