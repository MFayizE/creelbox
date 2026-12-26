// @vitest-environment node
import {describe, expect, it} from 'vite-plus/test'
import {decryptStoredProxyUrl, encryptProxyUrlForStorage, maskProxyUrlForRenderer, resolveIncomingProxyUrl, type ProxyCipher} from '@main/stores/proxySecretStorage.js'

const availableCipher: ProxyCipher = {
	isEncryptionAvailable: () => true,
	encryptString: plain => Buffer.from(`enc:${plain}`, 'utf8'),
	decryptString: buf => {
		const text = buf.toString('utf8')
		if (!text.startsWith('enc:')) throw new Error('bad ciphertext')
		return text.slice(4)
	}
}

const unavailableCipher: ProxyCipher = {
	isEncryptionAvailable: () => false,
	encryptString: () => {
		throw new Error('should not be called')
	},
	decryptString: () => {
		throw new Error('should not be called')
	}
}

describe('proxySecretStorage (M-196)', () => {
	it('encrypts proxy URLs containing a password and decrypts them cleanly', () => {
		const raw = 'http://alice:s3cr3t@proxy.example:8080'
		const stored = encryptProxyUrlForStorage(raw, availableCipher)
		expect(stored).toMatch(/^safe:/)
		expect(stored).not.toContain('s3cr3t')
		expect(decryptStoredProxyUrl(stored, availableCipher)).toBe(raw)
	})

	it('leaves credential-free proxy URLs unencrypted', () => {
		const raw = 'http://proxy.example:8080'
		expect(encryptProxyUrlForStorage(raw, availableCipher)).toBe(raw)
		expect(decryptStoredProxyUrl(raw, availableCipher)).toBe(raw)
	})

	it('falls back to plaintext when OS encryption is unavailable', () => {
		const raw = 'http://alice:s3cr3t@proxy.example:8080'
		expect(encryptProxyUrlForStorage(raw, unavailableCipher)).toBe(raw)
	})

	it('masks password for renderer and preserves stored password when masked placeholder is saved back', () => {
		const stored = 'http://alice:s3cr3t@proxy.example:8080'
		const masked = maskProxyUrlForRenderer(stored)
		expect(masked).toBe('http://alice:***@proxy.example:8080')
		expect(masked).not.toContain('s3cr3t')

		expect(resolveIncomingProxyUrl(masked, stored)).toBe(stored)
		expect(resolveIncomingProxyUrl('http://alice:newpass@proxy.example:8080', stored)).toBe('http://alice:newpass@proxy.example:8080')
		expect(resolveIncomingProxyUrl('', stored)).toBe('')
	})
})
