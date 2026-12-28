import NativeUtils from './NativeUtils'

/**
 * Decodes a base64 string containing text bytes into a JavaScript string.
 */
export const decodeString = async (data: string): Promise<string> => NativeUtils.decodeString(data)
