declare global {
  namespace AnyListen {
    namespace ExtensionVM {
      interface Extension {
        id: string
        name: string
        description?: string
        version: string
        author?: string
        homepage?: string
        grant: Extension.Grant[]
        publicKey: string
      }
      // interface RequestOptions {
      //   method?: 'get'
      //   timeout?: number
      //   headers?: Record<string, string>
      //   body?: string
      //   form?: string
      //   formData?: string
      //   binary?: string
      // }
      // interface Response {
      //   statusCode: number
      //   statusMessage: string
      //   headers: Record<string, string>
      //   raw: number[]
      //   body: string
      // }
      // type StorageActionTypes = AnyListen.IPCAction<'get', string[]>
      // | AnyListen.IPCAction<'set', Array<[string, string]>>
      // | AnyListen.IPCAction<'remove', string[]>
      // | AnyListen.IPCAction<'clear'>

      type AES_MODE = 'CBC_128_PKCS7Padding' | 'ECB_128_PKCS7Padding'
      type RSA_PADDING = 'RSA_PKCS1_OAEP_PADDING' | 'RSA_NO_PADDING'
      type EncryptEncoding = 'base64' | 'binary' | 'utf-8'
      type ConverterFormatFrom = 'base64' | 'hex' | 'utf-8'
      type ConverterFormatTo = 'binary' | 'base64' | 'hex' | 'utf-8'
      type ConverterBinaryFormatTo = 'base64' | 'hex' | 'utf-8'

      interface Env {
        clientType: ClientType
        platform: 'mac' | 'linux' | 'windows' | 'android' | 'ios'
        arch: 'arm' | 'arm64' | 'x86' | 'x64'
        locale: Locale
        version: string
        i18nMessages: Record<string, string>
      }

      interface VMContext {
        env_setup?: (_key: string, extension: Extension, env: Env) => void
        // preload -> host
        // __ext_host_call__?: (_key: string, action: keyof HostCallActions, data?: string) => void
        postmessage?: (message: [key: string, data: unknown]) => void

        vmFeature?: {
          timer: {
            set_timeout: (id: string, type: 0 | 1, ms: number) => void
            clear_timeout: (id: string) => void
            ontrigger_timeout: (handler: (id: string) => void) => void
          }
          utils?: {
            deflate: <T extends 'base64' | 'binary' = 'binary'>(
              data: Uint8Array | string,
              encoding?: T,
              options?: { finishFlush?: 'Z_FINISH' | 'Z_SYNC_FLUSH' }
            ) => T extends 'base64' ? string : Uint8Array
            inflate: <T extends 'utf-8' | 'binary' = 'binary'>(
              data: Uint8Array | string,
              encoding?: T,
              options?: { finishFlush?: 'Z_FINISH' | 'Z_SYNC_FLUSH' }
            ) => T extends 'utf-8' ? string : Uint8Array
            gzip: <T extends 'base64' | 'binary' = 'binary'>(
              data: Uint8Array | string,
              encoding?: T,
              options?: { finishFlush?: 'Z_FINISH' | 'Z_SYNC_FLUSH' }
            ) => T extends 'base64' ? string : Uint8Array
            gunzip: <T extends 'utf-8' | 'binary' = 'binary'>(
              data: Uint8Array | string,
              encoding?: T,
              options?: { finishFlush?: 'Z_FINISH' | 'Z_SYNC_FLUSH' }
            ) => T extends 'utf-8' ? string : Uint8Array
            aesEncrypt: (mode: AES_MODE, data: Uint8Array | string, key: Uint8Array | string, iv: Uint8Array | string) => string
            aesDecrypt: <T extends EncryptEncoding = 'binary'>(
              mode: AES_MODE,
              data: Uint8Array | string,
              key: Uint8Array | string,
              iv: Uint8Array | string,
              encoding?: T
            ) => T extends 'binary' ? Uint8Array : string
            rsaEncrypt: (mode: RSA_PADDING, data: Uint8Array | string, key: Uint8Array | string) => string
            rsaDecrypt: <T extends EncryptEncoding = 'binary'>(
              mode: RSA_PADDING,
              data: Uint8Array | string,
              key: Uint8Array | string,
              encoding?: T
            ) => T extends 'binary' ? Uint8Array : string
            md5: (text: string | Uint8Array) => string
            sha1: (text: string | Uint8Array) => string
            sha256: (text: string | Uint8Array) => string
            sha512: (text: string | Uint8Array) => string
            randomBytes: (size: number) => Uint8Array
            dataConverterBinary: <R extends ConverterBinaryFormatTo = 'utf-8'>(
              input: Uint8Array,
              toEncoding: R
            ) => R extends 'binary' ? Uint8Array : string
            dataConverterString: <R extends ConverterFormatTo = 'binary'>(
              input: string,
              fromEncoding: ConverterFormatFrom,
              toEncoding: R
            ) => R extends 'binary' ? Uint8Array : string
            iconvDecode: (data: Uint8Array | Uint16Array, encoding: string) => string
            iconvEncode: (data: string, encoding: string) => Uint8Array
          }
        }

        // host -> preload
        // __ext_preload__?: (key: string, action: keyof PreloadCallActions, data?: string) => void
        onmessage?: (handler: (message: [key: string, data: unknown]) => void) => void
      }
    }
  }
}

export {}
