import fs from 'node:fs'
import path from 'node:path'
import {builtinModules, createRequire} from 'node:module'
import {defineConfig} from 'electron-vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import Icons from 'unplugin-icons/vite'
import type {Plugin, PluginOption} from 'vite'
import {EXPLORE_ADBLOCK_PRELOAD_FILE} from './src/main/services/explore/exploreAdBlockPreload.js'
import {devServerCspPlugin} from './src/renderer/devServerCsp.js'

const require = createRequire(import.meta.url)
const {version} = require('./package.json') as {version: string}

// Vite's alias plugin rewrites `@shared/...` / `@preload/...` to the absolute
// resolved path before the `external` callback runs. On POSIX hosts the path
// starts with `/` and matches the relative-import branch. On Windows it is
// `D:\\...` / `C:/...` — those must be treated as internal too, otherwise the
// bundler keeps them as raw `require('D:\\a\\...')` calls that no other
// machine can resolve. CI runner path `D:\\a\\<repo>\\<repo>\\src\\...` was
// the original failure mode (Creelbox v0.3.2-beta.6 release).
// Workspace packages resolve to their sources, subpath exports included
// (`yt-dlp-bridge/runner` → `src/runner.ts`), so dev and build never need a
// package build first.
const WORKSPACE_PACKAGE_ALIASES = [
	{find: /^yt-dlp-bridge\/(.+)$/, replacement: `${path.resolve('packages/yt-dlp-bridge/src')}/$1.ts`},
	{find: /^yt-dlp-bridge$/, replacement: path.resolve('packages/yt-dlp-bridge/src/index.ts')},
	{find: /^ytdlp-errors$/, replacement: path.resolve('packages/ytdlp-errors/src/index.ts')},
	{find: /^creelbox-control$/, replacement: path.resolve('packages/creelbox-control/src/index.ts')}
]

// electron-vite 6 reads `build.rolldownOptions`, and rolldown takes `external`
// as an array of `string | RegExp`. A predicate is rejected outright ("Expected
// (string | RegExp) but received Function"), because electron-vite merges this
// into its own default array and a function cannot sit inside one.
//
// Arrays are additive, so externality can only be asserted here, never
// withdrawn: anything this list does not match is bundled. That is exactly what
// both bundle guards require — the packaged app ships no node_modules
// (electron-builder.json5 excludes them), so every npm dependency must be
// inlined and only the runtime's own modules stay external. See
// scripts/check-main-bundle.ts and scripts/check-preload-bundle.ts.
//
// Vite's alias plugin rewrites `@shared/...` / `@preload/...` to an absolute
// path before `external` is applied. On Windows that is `D:\\...`, which
// matches nothing here and is therefore bundled — which is the point. Raw
// `require('D:\\a\\...')` calls in the output resolve on no other machine; CI
// runner path `D:\\a\\<repo>\\<repo>\\src\\...` was the original failure mode
// (Creelbox v0.3.2-beta.6 release). Any entry added below must keep that true.
export const RUNTIME_EXTERNAL: (string | RegExp)[] = ['electron', /^electron\/.+/, ...builtinModules.flatMap(m => [m, `node:${m}`])]

export function isExternalRuntimeImport(id: string): boolean {
	return RUNTIME_EXTERNAL.some(pattern => (typeof pattern === 'string' ? pattern === id : pattern.test(id)))
}
export function readRendererDevServerPort(env: Record<string, string | undefined> = process.env): number {
	const raw = env.CREELBOX_RENDERER_PORT
	if (!raw) return 5173
	const port = Number(raw)
	if (!Number.isInteger(port) || port < 1 || port > 65_535) {
		throw new Error(`Invalid CREELBOX_RENDERER_PORT: ${raw}`)
	}
	return port
}

const GHOSTERY_PRELOAD_PATH_MODULE = '\0creelbox:ghostery-preload-path'
const GHOSTERY_ELECTRON_DIR = /[\\/]@ghostery[\\/]adblocker-electron[\\/]/

// @ghostery/adblocker-electron finds its cosmetic preload with
// createRequire(import.meta.url).resolve(...) as its module loads. That needs
// node_modules, which the packaged app does not ship, and check:main-bundle
// cannot see it (it is no import). Its preload_path module is swapped for one
// pointing at a copy of the preload emitted next to the main bundle, the file
// the Explore ad blocker registers.
export function exploreAdBlockPreloadPlugin(): Plugin {
	return {
		name: 'creelbox-explore-adblock-preload',
		// Before Vite's own resolver, which would resolve the relative import first.
		enforce: 'pre',
		resolveId(source, importer) {
			return source === './preload_path.js' && importer !== undefined && GHOSTERY_ELECTRON_DIR.test(importer) ? GHOSTERY_PRELOAD_PATH_MODULE : null
		},
		load(id) {
			if (id !== GHOSTERY_PRELOAD_PATH_MODULE) return null
			return `import {fileURLToPath} from 'node:url'\nexport const PRELOAD_PATH = fileURLToPath(new URL(${JSON.stringify(`./${EXPLORE_ADBLOCK_PRELOAD_FILE}`)}, import.meta.url))\n`
		},
		generateBundle() {
			const preload = createRequire(require.resolve('@ghostery/adblocker-electron')).resolve('@ghostery/adblocker-electron-preload')
			this.emitFile({type: 'asset', fileName: EXPLORE_ADBLOCK_PRELOAD_FILE, source: fs.readFileSync(preload, 'utf8')})
		}
	}
}

export default defineConfig(() => {
	const rendererDevServerPort = readRendererDevServerPort()

	return {
		main: {
			plugins: [exploreAdBlockPreloadPlugin()],
			resolve: {alias: [{find: '@main', replacement: path.resolve('src/main')}, {find: '@shared', replacement: path.resolve('src/shared')}, ...WORKSPACE_PACKAGE_ALIASES]},
			build: {
				externalizeDeps: false,
				// electron-vite 6 defaults to `build.rolldownOptions` and reads it
				// directly. `rollupOptions` now only reaches it through Vite's compat
				// layer, which merges `external` into rolldown's default array — where a
				// function is rejected outright ('Expected (string | RegExp) but received
				// Function'). Set the option electron-vite actually reads.
				rolldownOptions: {
					// Keep the main bundle self-contained for native ESM on Windows.
					// Electron's main process uses Node's ESM loader, which resolves
					// modules as URLs. When npm deps stay external, packaged asar
					// resolution can surface raw `D:\\...` paths on Windows; Node then
					// rejects them with ERR_UNSUPPORTED_ESM_URL_SCHEME because they are
					// not valid `file://` URLs. Bundling npm deps removes those runtime
					// bare-import resolutions entirely. Only `electron` and `node:*`
					// stay external because the runtime owns them.
					external: RUNTIME_EXTERNAL,
					output: {format: 'es' as const, entryFileNames: '[name].js'}
				}
			}
		},
		preload: {
			define: {__APP_VERSION__: JSON.stringify(version)},
			resolve: {alias: {'@preload': path.resolve('src/preload'), '@shared': path.resolve('src/shared')}},
			// Electron 42 sandboxed preload does not support ESM. Source uses .cts
			// (matches Element-desktop convention: .cts → .cjs is the contract that
			// this file stays CommonJS). electron-vite's findLibEntry only checks
			// {js,ts,mjs,cjs} so we must point lib.entry at the .cts explicitly.
			build: {
				externalizeDeps: true,
				lib: {entry: path.resolve('src/preload/index.cts')},
				// electron-vite 6 defaults to `build.rolldownOptions` and reads it
				// directly. `rollupOptions` now only reaches it through Vite's compat
				// layer, which merges `external` into rolldown's default array — where a
				// function is rejected outright ('Expected (string | RegExp) but received
				// Function'). Set the option electron-vite actually reads.
				rolldownOptions: {
					// Same shape as main: rolldown re-bundles deps when output is CJS
					// unless we re-assert externals here. Crucially, `electron` lives in
					// devDependencies so the auto-externalize plugin skips it; without
					// an explicit external the bundler inlines `node_modules/electron`
					// (the npm postinstall shim, NOT the runtime electron module),
					// breaking ipcRenderer/contextBridge at preload load time.
					external: RUNTIME_EXTERNAL,
					output: {format: 'cjs' as const, entryFileNames: '[name].cjs'}
				}
			}
		},
		renderer: {
			server: {host: '127.0.0.1', port: rendererDevServerPort, strictPort: true},
			resolve: {alias: [{find: '@renderer', replacement: path.resolve('src/renderer/src')}, {find: '@shared', replacement: path.resolve('src/shared')}, ...WORKSPACE_PACKAGE_ALIASES]},
			plugins: [react(), tailwindcss(), Icons({compiler: 'jsx', jsx: 'react'}) as PluginOption, devServerCspPlugin()]
		}
	}
})
