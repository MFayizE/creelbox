// index.html holds the policy that ships, so a build needs no step to be strict.
// Only a dev server gets more: hot reload talks to it over a local socket.
const SHIPPED_RULE = "connect-src 'self';"
const DEV_SERVER_RULE = "connect-src 'self' ws://127.0.0.1:* ws://localhost:* http://127.0.0.1:* http://localhost:*;"

export function devServerCspPlugin(): {name: string; apply: 'serve'; transformIndexHtml: (html: string) => string} {
	return {
		name: 'creelbox-dev-server-csp',
		apply: 'serve',
		transformIndexHtml(html) {
			if (!html.includes(SHIPPED_RULE)) throw new Error(`index.html has no "${SHIPPED_RULE}" to extend for the dev server`)
			return html.replace(SHIPPED_RULE, DEV_SERVER_RULE)
		}
	}
}
