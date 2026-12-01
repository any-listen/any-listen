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

      type AES_MODE = 'CBC_128_PKCS7Padding' | 'ECB_128_NoPadding'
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
        postmessage?: (key: string, data: unknown) => void

        vmFeature?: {
          timer: {
            set_timeout: (id: string, type: 0 | 1, ms: number) => void
            clear_timeout: (id: string) => void
            ontrigger_timeout: (handler: (id: string) => void) => void
          }
        }
        // vmUtils?: {
        //   utils_str2b64: (data: string) => string
        //   utils_b642buf: (data: string) => Uint8Array
        //   utils_buf2str: (data: Uint8Array) => string
        //   utils_str2buf: (data: string) => Uint8Array
        //   utils_str2md5: (data: string) => string
        //   utils_aes_encrypt: (
        //     mode: AES_MODE,
        //     data: Uint8Array | string,
        //     key: Uint8Array | string,
        //     iv: Uint8Array | string
        //   ) => string
        //   utils_rsa_encrypt: (mode: RSA_PADDING, data: Uint8Array | string, key: Uint8Array | string) => string
        //   utils_iconv_decode: (data: Uint8Array, encoding: string) => string
        //   utils_iconv_encode: (data: string, encoding: string) => Uint8Array
        // }

        // host -> preload
        // __ext_preload__?: (key: string, action: keyof PreloadCallActions, data?: string) => void
        onmessage?: (key: string, handler: (key: string, data: unknown) => void) => void
      }
    }
  }
}

export {}
