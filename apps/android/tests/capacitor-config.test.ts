import {expect, it} from 'vite-plus/test'
import config from '../capacitor.config.js'

// The page holds the native functions. With `captureInput`, Capacitor runs keyboard text as script in it.
it('leaves typing to the standard Android keyboard connection', () => {
	expect(config.android?.captureInput ?? false).toBe(false)
})

// Left out, Capacitor allows a debugger in debug builds only. Set, it applies to release builds too.
it('does not open the page to a debugger in every build', () => {
	expect(config.android?.webContentsDebuggingEnabled ?? false).toBe(false)
})

it('still refuses insecure content', () => {
	expect(config.android?.allowMixedContent).toBe(false)
})
