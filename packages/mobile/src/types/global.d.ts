/* eslint-disable @typescript-eslint/naming-convention */
declare namespace AnyListen {
  interface CmdParams {
    /**
     * 搜索，启动软件时自动在搜索框搜索指定的内容，例如：-search="突然的自我 - 伍佰"
     */
    search?: string

    /**
     * 禁用硬件加速启动
     */
    dha?: boolean

    /**
     * 以非透明模式启动
     */
    dt?: boolean

    /**
     * 禁用硬件媒体密钥处理
     */
    dhmkh?: boolean

    /**
     * 设置代理服务器，代理应用的所有流量，例：-proxy-server="127.0.0.1:1081"（不支持设置账号密码，v1.17.0起新增）。注：应用内“设置-网络-代理设置”仅代理接口请求的流量，优先级更高
     */
    'proxy-server'?: string

    /**
     * 以分号分隔的主机列表绕过代理服务器，例：-proxy-bypass-list="<local>;*.google.com;*foo.com;1.2.3.4:5678"（与-proxy-server一起使用才有效，v1.17.0起新增）。注：此设置对应用内接口请求无效
     */
    'proxy-bypass-list'?: string

    /**
     * 启动时播放指定列表的音乐
     */
    play?: string

    /**
     * 启动开发者工具
     */
    odt?: boolean
  }

  // type QualityList = Partial<Record<AnyListen.Source, AnyListen.Quality[]>>

  interface EnvParams {
    cmdParams: CmdParams
    workAreaSize?: Electron.Size
  }
}

declare const __GIT_COMMIT__: string
declare const __GIT_COMMIT_DATE__: string

declare const performance: {
  now: () => number
}
declare const queueMicrotask: (callback: () => void) => void
declare const structuredClone: <T>(value: T) => T

/**
 * TextEncoder takes a stream of code points as input and emits a stream of
 * UTF-8 bytes. Hermes only supports UTF-8 encoding.
 *
 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextEncoder)
 */
interface TextEncoder {
  /** Always `"utf-8"`. [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextEncoder/encoding) */
  readonly encoding: 'utf-8'
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextEncoder/encode) */
  encode: (input?: string) => Uint8Array
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextEncoder/encodeInto) */
  encodeInto: (input: string, destination: Uint8Array) => TextEncoderEncodeIntoResult
}

declare const TextEncoder: {
  prototype: TextEncoder
  new (): TextEncoder
}

/**
 * TextDecoder takes a stream of bytes as input and emits a stream of code
 * points.
 *
 * Hermes supports the following encodings:
 * UTF-8, UTF-16LE, UTF-16BE, and single-byte encodings (ISO-8859-2 through
 * ISO-8859-16, Windows-874, Windows-1250 through Windows-1258, KOI8-R,
 * KOI8-U, IBM866, Macintosh, x-mac-cyrillic).
 *
 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextDecoder)
 */
interface TextDecoder {
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextDecoder/encoding) */
  readonly encoding: string
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextDecoder/fatal) */
  readonly fatal: boolean
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextDecoder/ignoreBOM) */
  readonly ignoreBOM: boolean
  /** [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextDecoder/decode) */
  decode: (input?: ArrayBufferView | ArrayBuffer, options?: TextDecodeOptions) => string
}

/**
 * Options for {@link TextDecoder.decode}.
 *
 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextDecoder/decode#options)
 */
interface TextDecodeOptions {
  /**
   * If `true`, indicates that additional data will follow in subsequent calls
   * to `decode()`. Defaults to `false`.
   */
  stream?: boolean | undefined
}
/**
 * Options for the {@link TextDecoder} constructor.
 *
 * [MDN Reference](https://developer.mozilla.org/docs/Web/API/TextDecoder/TextDecoder#options)
 */
interface TextDecoderOptions {
  /** If `true`, a `TypeError` is thrown on invalid byte sequences. Defaults to `false`. */
  fatal?: boolean | undefined
  /** If `true`, the byte order mark is included in the output. Defaults to `false`. */
  ignoreBOM?: boolean | undefined
}
declare const TextDecoder: {
  prototype: TextDecoder
  new (label?: string, options?: TextDecoderOptions): TextDecoder
}
