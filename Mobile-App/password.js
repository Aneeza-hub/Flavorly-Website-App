// DEMO ONLY. Passwords are never stored as plain text: we keep a random salt and a SHA-256 hash.
// This is still not production security: there is no server, and data on the device can be
// read or changed by someone with access to it.
import * as Crypto from 'expo-crypto'

export const makeSalt = () => Crypto.randomUUID()

export const hashPassword = (password, salt) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`)
