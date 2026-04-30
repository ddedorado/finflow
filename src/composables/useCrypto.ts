import CryptoJS from 'crypto-js'
import { ref } from 'vue'
import { ENCRYPTION_ITERATIONS, ENCRYPTION_KEY_SIZE } from '@/utils/constants'

const derivedKey = ref<string | null>(null)

export function useCrypto() {
  const deriveKey = (password: string, salt: string): string => {
    const key = CryptoJS.PBKDF2(password, salt, {
      keySize: ENCRYPTION_KEY_SIZE / 32,
      iterations: ENCRYPTION_ITERATIONS,
    })
    return key.toString()
  }

  const initKey = (password: string, userId: string) => {
    derivedKey.value = deriveKey(password, userId)
  }

  const clearKey = () => {
    derivedKey.value = null
  }

  const encrypt = (plaintext: string): string => {
    if (!derivedKey.value) throw new Error('Encryption key not initialized')
    const iv = CryptoJS.lib.WordArray.random(16)
    const encrypted = CryptoJS.AES.encrypt(plaintext, derivedKey.value, { iv })
    return iv.toString() + ':' + encrypted.toString()
  }

  const decrypt = (ciphertext: string): string => {
    if (!derivedKey.value) throw new Error('Encryption key not initialized')
    const [ivHex, encryptedData] = ciphertext.split(':')
    if (!ivHex || !encryptedData) throw new Error('Invalid ciphertext format')
    const iv = CryptoJS.enc.Hex.parse(ivHex)
    const decrypted = CryptoJS.AES.decrypt(encryptedData, derivedKey.value, { iv })
    return decrypted.toString(CryptoJS.enc.Utf8)
  }

  const isKeyReady = (): boolean => derivedKey.value !== null

  return {
    initKey,
    clearKey,
    encrypt,
    decrypt,
    isKeyReady,
  }
}
