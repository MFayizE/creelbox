import {safeStorage} from 'electron'
import log from 'electron-log/main.js'
import {parseProxySetting} from '@main/utils/proxyUrl.js'

const logger = log.scope('settings')
const SAFE_PREFIX = 'safe:'

export interface ProxyCipher {
	isEncryptionAvailable(): boolean
	encryptString(plainText: string): Buffer
	decryptString(encrypted: Buffer): string
}

const defaultCipher: ProxyCipher = {
	isEncryptionAvailable: () => {
		try {
			// oxlint-disable-next-line typescript/no-deprecated -- SettingsStore load/persist is synchronous; async safeStorage migration belongs outside IMP-032.
			return safeStorage.isEncryptionAvailable()
		} catch {
			return false
		}
	},
	// oxlint-disable-next-line typescript/no-deprecated -- SettingsStore load/persist is synchronous.
	encryptString: plain => safeStorage.encryptString(plain),
	// oxlint-disable-next-line typescript/no-deprecated -- SettingsStore load/persist is synchronous.
	decryptString: buf => safeStorage.decryptString(buf)
}

export function isEncryptedProxyUrl(value: string | undefined): boolean {
	return typeof value === 'string' && value.startsWith(SAFE_PREFIX)
}

/**
 * Encrypts a proxy URL containing credentials using OS-backed safeStorage.
 * Credential-free URLs stay plaintext. Falls back to plaintext when the OS
 * keyring is unavailable (and logs a warning without the secret).
 */
export function encryptProxyUrlForStorage(raw: string | undefined, cipher: ProxyCipher = defaultCipher): string | undefined {
	if (raw === undefined) return undefined
	const trimmed = raw.trim()
	if (!trimmed || isEncryptedProxyUrl(trimmed)) return raw
	const parsed = parseProxySetting(trimmed)
	if (parsed.kind !== 'proxy' || !parsed.credentials?.password) return raw
	if (!cipher.isEncryptionAvailable()) {
		logger.warn('OS secret storage unavailable; proxy password cannot be encrypted at rest')
		return raw
	}
	return `${SAFE_PREFIX}${cipher.encryptString(trimmed).toString('base64')}`
}

export function decryptStoredProxyUrl(stored: string | undefined, cipher: ProxyCipher = defaultCipher): string | undefined {
	if (stored === undefined || !isEncryptedProxyUrl(stored)) return stored
	if (!cipher.isEncryptionAvailable()) {
		logger.warn('OS secret storage unavailable; encrypted proxy setting could not be decrypted')
		return undefined
	}
	try {
		return cipher.decryptString(Buffer.from(stored.slice(SAFE_PREFIX.length), 'base64'))
	} catch {
		logger.warn('Encrypted proxy setting could not be decrypted')
		return undefined
	}
}

/** Returns the proxy URL with any password replaced by `***` for renderer display. */
export function maskProxyUrlForRenderer(raw: string | undefined): string | undefined {
	if (raw === undefined) return undefined
	const trimmed = raw.trim()
	if (!trimmed) return raw
	const parsed = parseProxySetting(trimmed)
	if (parsed.kind !== 'proxy' || !parsed.credentials?.password) return raw
	try {
		const url = new URL(parsed.url)
		url.password = '***'
		const href = url.href
		return href.endsWith('/') ? href.slice(0, -1) : href
	} catch {
		return parsed.redacted
	}
}

/**
 * When the renderer saves back the masked placeholder password (`***`),
 * preserve the stored password instead of overwriting it with `***`.
 */
export function resolveIncomingProxyUrl(incoming: string | undefined, storedPlain: string | undefined): string | undefined {
	if (incoming === undefined) return undefined
	const trimmed = incoming.trim()
	if (!trimmed) return ''
	const incomingParsed = parseProxySetting(trimmed)
	const storedParsed = parseProxySetting(storedPlain)
	if (incomingParsed.kind === 'proxy' && incomingParsed.credentials?.password === '***' && storedParsed.kind === 'proxy' && storedParsed.credentials?.password && incomingParsed.chromiumRules === storedParsed.chromiumRules && incomingParsed.credentials.username === storedParsed.credentials.username) {
		return storedPlain
	}
	return incoming
}
