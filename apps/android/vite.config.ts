import path from 'node:path'
import {createRequire} from 'node:module'
import {defineConfig} from 'vite-plus'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import Icons from 'unplugin-icons/vite'

const require = createRequire(import.meta.url)
const rootDir = path.resolve(import.meta.dirname, '../..')
const rootPkg = require(path.join(rootDir, 'package.json')) as {version: string}

export default defineConfig({
	root: import.meta.dirname,
	base: './',
	plugins: [react(), tailwindcss(), Icons({compiler: 'jsx', jsx: 'react'})],
	define: {__CREELBOX_ANDROID_VERSION__: JSON.stringify(rootPkg.version)},
	resolve: {
		alias: [
			{find: 'electron-log/renderer.js', replacement: path.resolve(import.meta.dirname, 'src/shims/electronLogRenderer.ts')},
			{find: /^@fontsource\/noto-sans-.*$/, replacement: path.resolve(import.meta.dirname, 'src/shims/empty.css')},
			{find: '@renderer', replacement: path.join(rootDir, 'src/renderer/src')},
			{find: '@shared', replacement: path.join(rootDir, 'src/shared')},
			{find: /^yt-dlp-bridge\/(.+)$/, replacement: `${path.join(rootDir, 'packages/yt-dlp-bridge/src')}/$1.ts`},
			{find: /^yt-dlp-bridge$/, replacement: path.join(rootDir, 'packages/yt-dlp-bridge/src/index.ts')},
			{find: /^ytdlp-errors$/, replacement: path.join(rootDir, 'packages/ytdlp-errors/src/index.ts')},
			{find: /^creelbox-control$/, replacement: path.join(rootDir, 'packages/creelbox-control/src/index.ts')}
		]
	},
	server: {port: 5175, strictPort: true, fs: {allow: [rootDir]}},
	build: {outDir: 'dist', emptyOutDir: true, target: 'chrome120', cssMinify: true, sourcemap: false, reportCompressedSize: false},
	test: {globals: true, environment: 'jsdom', include: ['tests/**/*.test.{ts,tsx}'], setupFiles: ['tests/noNetwork.ts'], testTimeout: 15_000}
})
