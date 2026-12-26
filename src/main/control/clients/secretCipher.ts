// What encrypts a local client's secret at rest. The handshake keys an HMAC
// with the secret, so the file must hold the secret itself; the cipher keeps
// it out of the clear. Injected, so tests never reach Electron or the keychain.

export interface SecretCipher {
	// Whether a secret written now would really be encrypted.
	available(): Promise<boolean>
	encrypt(plain: string): Promise<Buffer>
	decrypt(data: Buffer): Promise<string>
}

// Electron's safeStorage async APIs (sync methods are removed in Electron 46/47).
export interface SafeStorage {
	isAsyncEncryptionAvailable(): Promise<boolean>
	getSelectedStorageBackend(): 'basic_text' | 'gnome_libsecret' | 'kwallet' | 'kwallet5' | 'kwallet6' | 'unknown'
	encryptStringAsync(plain: string): Promise<Buffer>
	decryptStringAsync(data: Buffer): Promise<{result: string; shouldReEncrypt: boolean}>
}

// On Linux with no keyring safeStorage falls back to basic_text, a key hard-
// coded in Chromium: as good as plaintext, so it counts as unavailable.
export async function safeStorageEncrypts(safeStorage: Pick<SafeStorage, 'isAsyncEncryptionAvailable' | 'getSelectedStorageBackend'>, platform: NodeJS.Platform): Promise<boolean> {
	if (!(await safeStorage.isAsyncEncryptionAvailable())) return false
	return platform !== 'linux' || safeStorage.getSelectedStorageBackend() !== 'basic_text'
}

// safeStorage needs the app to be ready; nothing here calls it before use.
export function safeStorageCipher(safeStorage: SafeStorage, platform: NodeJS.Platform): SecretCipher {
	const available = (): Promise<boolean> => safeStorageEncrypts(safeStorage, platform)
	return {
		available,
		encrypt: async plain => {
			if (!(await available())) throw new Error('safeStorage cannot encrypt here')
			return safeStorage.encryptStringAsync(plain)
		},
		decrypt: async data => (await safeStorage.decryptStringAsync(data)).result
	}
}

const E2E_TEST_MARK = 'creelbox-e2e-test-cipher:'

// NOT ENCRYPTION. Unpackaged E2E runs only: they must never reach the
// keychain (a dialog on the desktop) and Linux CI has no keyring. A packaged
// build never gets it, whatever its environment.
export const e2eTestSecretCipher: SecretCipher = {
	available: () => Promise.resolve(true),
	encrypt: plain => Promise.resolve(Buffer.from(`${E2E_TEST_MARK}${plain}`, 'utf8')),
	decrypt: data => {
		const text = data.toString('utf8')
		if (!text.startsWith(E2E_TEST_MARK)) return Promise.reject(new Error('not made by the E2E test cipher'))
		return Promise.resolve(text.slice(E2E_TEST_MARK.length))
	}
}
