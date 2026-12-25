// @vitest-environment node

import {describe, expect, it, vi} from 'vite-plus/test'
import {e2eTestSecretCipher, type SafeStorage, safeStorageCipher, safeStorageEncrypts} from '@main/control/clients/secretCipher.js'

// What encrypts a local client's secret: Electron's safeStorage when it
// really encrypts, and a marked test cipher in unpackaged E2E runs only.

function fakeSafeStorage(overrides: Partial<SafeStorage> = {}): SafeStorage {
	return {
		isAsyncEncryptionAvailable: () => Promise.resolve(true),
		getSelectedStorageBackend: () => 'gnome_libsecret',
		encryptStringAsync: plain => Promise.resolve(Buffer.from(`enc:${plain}`)),
		decryptStringAsync: data => Promise.resolve({result: data.toString('utf8').replace(/^enc:/, ''), shouldReEncrypt: false}),
		...overrides
	}
}

describe('safeStorageEncrypts', () => {
	it('counts safeStorage only when it is available and, on Linux, not the hard-coded basic_text key', async () => {
		await expect(safeStorageEncrypts(fakeSafeStorage(), 'darwin')).resolves.toBe(true)
		await expect(safeStorageEncrypts(fakeSafeStorage(), 'win32')).resolves.toBe(true)
		await expect(safeStorageEncrypts(fakeSafeStorage(), 'linux')).resolves.toBe(true)
		await expect(safeStorageEncrypts(fakeSafeStorage({isAsyncEncryptionAvailable: () => Promise.resolve(false)}), 'darwin')).resolves.toBe(false)
		await expect(safeStorageEncrypts(fakeSafeStorage({isAsyncEncryptionAvailable: () => Promise.resolve(false)}), 'linux')).resolves.toBe(false)
		await expect(safeStorageEncrypts(fakeSafeStorage({getSelectedStorageBackend: () => 'basic_text'}), 'linux')).resolves.toBe(false)
		await expect(safeStorageEncrypts(fakeSafeStorage({getSelectedStorageBackend: () => 'kwallet6'}), 'linux')).resolves.toBe(true)
	})

	it('asks for the Linux backend only on Linux', async () => {
		const getSelectedStorageBackend = vi.fn(() => 'basic_text' as const)
		await expect(safeStorageEncrypts(fakeSafeStorage({getSelectedStorageBackend}), 'darwin')).resolves.toBe(true)
		expect(getSelectedStorageBackend).not.toHaveBeenCalled()
	})
})

describe('safeStorageCipher', () => {
	it('touches safeStorage only when used', async () => {
		const isAsyncEncryptionAvailable = vi.fn(() => Promise.resolve(true))
		const cipher = safeStorageCipher(fakeSafeStorage({isAsyncEncryptionAvailable}), 'linux')
		expect(isAsyncEncryptionAvailable).not.toHaveBeenCalled()
		await expect(cipher.available()).resolves.toBe(true)
		await expect(cipher.decrypt(await cipher.encrypt('secret'))).resolves.toBe('secret')
	})

	it('refuses to encrypt with the basic_text key', async () => {
		const cipher = safeStorageCipher(fakeSafeStorage({getSelectedStorageBackend: () => 'basic_text'}), 'linux')
		await expect(cipher.available()).resolves.toBe(false)
		await expect(cipher.encrypt('secret')).rejects.toThrow()
	})
})

describe('e2eTestSecretCipher', () => {
	it('round-trips, and refuses data it did not make', async () => {
		await expect(e2eTestSecretCipher.available()).resolves.toBe(true)
		const data = await e2eTestSecretCipher.encrypt('secret')
		await expect(e2eTestSecretCipher.decrypt(data)).resolves.toBe('secret')
		await expect(e2eTestSecretCipher.decrypt(Buffer.from('secret'))).rejects.toThrow()
	})
})
