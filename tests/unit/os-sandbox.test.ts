import {describe, expect, it} from 'vite-plus/test'
import {isOsSandboxMissing} from '@main/utils/osSandbox.js'

const switches = (...names: string[]): {hasSwitch: (name: string) => boolean} => ({hasSwitch: name => names.includes(name)})

describe('isOsSandboxMissing', () => {
	it.each([
		{name: 'the launcher says it started the app without one', env: {CREELBOX_NO_SANDBOX: '1'}, commandLine: switches(), missing: true},
		{name: 'the AppImage starter added the switch without the variable', env: {}, commandLine: switches('no-sandbox'), missing: true},
		{name: 'both are there', env: {CREELBOX_NO_SANDBOX: '1'}, commandLine: switches('no-sandbox'), missing: true},
		{name: 'neither is there', env: {}, commandLine: switches('disable-gpu'), missing: false},
		{name: 'the variable is set to something else', env: {CREELBOX_NO_SANDBOX: '0'}, commandLine: switches(), missing: false}
	])('is $missing when $name', ({env, commandLine, missing}) => {
		expect(isOsSandboxMissing(env, commandLine)).toBe(missing)
	})
})
