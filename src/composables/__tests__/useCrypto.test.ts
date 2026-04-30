import { describe, it, expect } from 'vitest'
import CryptoJS from 'crypto-js'

const ENCRYPTION_ITERATIONS = 100000
const ENCRYPTION_KEY_SIZE = 256

function deriveKey(password: string, salt: string): string {
  const key = CryptoJS.PBKDF2(password, salt, {
    keySize: ENCRYPTION_KEY_SIZE / 32,
    iterations: ENCRYPTION_ITERATIONS,
  })
  return key.toString()
}

function encrypt(plaintext: string, derivedKey: string): string {
  const iv = CryptoJS.lib.WordArray.random(16)
  const encrypted = CryptoJS.AES.encrypt(plaintext, derivedKey, { iv })
  return iv.toString() + ':' + encrypted.toString()
}

function decrypt(ciphertext: string, derivedKey: string): string {
  const [ivHex, encryptedData] = ciphertext.split(':')
  if (!ivHex || !encryptedData) throw new Error('Invalid ciphertext format')
  const iv = CryptoJS.enc.Hex.parse(ivHex)
  const decrypted = CryptoJS.AES.decrypt(encryptedData, derivedKey, { iv })
  return decrypted.toString(CryptoJS.enc.Utf8)
}

describe('useCrypto logic', () => {
  const password = 'mySecureP@ss123'
  const userId = 'user-uuid-abc-123'

  it('derives a consistent key from same inputs', () => {
    const key1 = deriveKey(password, userId)
    const key2 = deriveKey(password, userId)
    expect(key1).toBe(key2)
    expect(key1.length).toBeGreaterThan(0)
  })

  it('derives different keys for different passwords', () => {
    const key1 = deriveKey(password, userId)
    const key2 = deriveKey('differentPassword', userId)
    expect(key1).not.toBe(key2)
  })

  it('derives different keys for different salts', () => {
    const key1 = deriveKey(password, userId)
    const key2 = deriveKey(password, 'another-user-id')
    expect(key1).not.toBe(key2)
  })

  it('encrypts and decrypts text correctly', () => {
    const key = deriveKey(password, userId)
    const plaintext = 'Hello World 123.45'
    const ciphertext = encrypt(plaintext, key)

    expect(ciphertext).not.toBe(plaintext)
    expect(ciphertext).toContain(':')

    const result = decrypt(ciphertext, key)
    expect(result).toBe(plaintext)
  })

  it('produces different ciphertexts for same plaintext (random IV)', () => {
    const key = deriveKey(password, userId)
    const plaintext = 'same text'
    const cipher1 = encrypt(plaintext, key)
    const cipher2 = encrypt(plaintext, key)

    expect(cipher1).not.toBe(cipher2)

    expect(decrypt(cipher1, key)).toBe(plaintext)
    expect(decrypt(cipher2, key)).toBe(plaintext)
  })

  it('fails to decrypt with wrong key', () => {
    const key = deriveKey(password, userId)
    const wrongKey = deriveKey('wrongpass', userId)
    const ciphertext = encrypt('secret data', key)

    const result = decrypt(ciphertext, wrongKey)
    expect(result).not.toBe('secret data')
  })

  it('throws on invalid ciphertext format', () => {
    const key = deriveKey(password, userId)
    expect(() => decrypt('invalid-no-colon', key)).toThrow('Invalid ciphertext format')
  })

  it('handles special characters and unicode', () => {
    const key = deriveKey(password, userId)
    const texts = ['Café €123,45', '日本語テスト', 'Línea\ncon\nsaltos', '{"json":"value"}']

    for (const text of texts) {
      const cipher = encrypt(text, key)
      expect(decrypt(cipher, key)).toBe(text)
    }
  })
})
