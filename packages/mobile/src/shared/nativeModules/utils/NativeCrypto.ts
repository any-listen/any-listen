import type { TurboModule } from 'react-native'
import { TurboModuleRegistry } from 'react-native'

export interface NativeRsaKeyPair {
  publicKey: string
  privateKey: string
}

export interface Spec extends TurboModule {
  randomBytes: (size: number) => Promise<string>
  randomUUID: () => Promise<string>
  generateRsaKey: () => Promise<NativeRsaKeyPair>
  rsaEncrypt: (mode: string, dataBase64: string, key: string) => Promise<string>
  rsaDecrypt: (mode: string, dataBase64: string, key: string, encoding: string) => Promise<string>
  aesEncrypt: (mode: string, dataBase64: string, keyBase64: string, ivBase64: string) => Promise<string>
  aesDecrypt: (mode: string, dataBase64: string, keyBase64: string, ivBase64: string, encoding: string) => Promise<string>
  digest: (algorithm: string, data: string, encoding: string) => Promise<string>
  base64Decode: (data: string) => Promise<string>
}

export default TurboModuleRegistry.getEnforcing<Spec>('CryptoModule')
