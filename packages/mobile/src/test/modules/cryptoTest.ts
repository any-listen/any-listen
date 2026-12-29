import {
  aesDecrypt,
  aesEncrypt,
  base64Decode,
  generateRsaKey,
  md5,
  randomBytes,
  randomUUID,
  rsaDecrypt,
  rsaEncrypt,
  sha1,
  sha256,
  sha512,
} from '@/shared/nativeModules/utils/crypto'

// const publicKey = `
// -----BEGIN PUBLIC KEY-----
// MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0rggENU2JbXgYGoQBIyqlBJP76mgMKh8
// 5gRIUsAwoq/Oj7qEoKYX9jqtnRgAwEPIV7aLMQxGryfm9fGlohDcUPtcF6za5l6L9Szd+0McOCxZ
// SY98/pPFdTYnBHRHPrHHYqzqs4y5wPqpFFNrt2z312YS4xy3SYHkooNPxL0OscxejeG9KtmXQmMd
// ejm2MxOIuItlqGHpdwInlvY8Wm/gOMvBmPVffsMaNB412xSZA25D3gRNZRO6O28+S2pXRdSbmFX6
// DLWQ/xRDJW1QnfbtjbAJ7Xo1X1anS/NEKRpZqHidjjWI43rL/LhcIAt45a1MkxpBEO+1yCivaNCF
// E5jyQwIDAQAB
// -----END PUBLIC KEY-----
// `
const privateKey = `
-----BEGIN PRIVATE KEY-----
MIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQDSuCAQ1TYlteBgahAEjKqUEk/v
qaAwqHzmBEhSwDCir86PuoSgphf2Oq2dGADAQ8hXtosxDEavJ+b18aWiENxQ+1wXrNrmXov1LN37
Qxw4LFlJj3z+k8V1NicEdEc+scdirOqzjLnA+qkUU2u3bPfXZhLjHLdJgeSig0/EvQ6xzF6N4b0q
2ZdCYx16ObYzE4i4i2WoYel3AieW9jxab+A4y8GY9V9+wxo0HjXbFJkDbkPeBE1lE7o7bz5LaldF
1JuYVfoMtZD/FEMlbVCd9u2NsAntejVfVqdL80QpGlmoeJ2ONYjjesv8uFwgC3jlrUyTGkEQ77XI
KK9o0IUTmPJDAgMBAAECggEAUCLE0xH6pym9XH1JfSlvv6MdMkQ8jvSslx8+z/WWKXCZqjBhOuUf
jL0xBGK5+mRsvurFkZAdG4SdwZ+2AWXPG58UHU7X6q8/I6z9+I3DoBtBk4eVng1dlR9UhE2iQJYE
gSLImSLmC51oCrpU5ytyL8D6YtOrYrGa3TD595R8j6G8ElDuvgeqIeFdb5CQUm/4/v+kZ8i8QzGY
lZ65N/mIyl6xB+DnZmWtPRk9HXDdtAnNQlj7uUrKdChq4JNIbwOmrjdmfVkpk5f5JBrCLt8YjGDM
Tf0bSfQcX/PGtm5RHb95XsAp4nGMhVnV44Dnw7kHLIElHRYtt3oXu/SHo3/BDQKBgQDrEpmFaYNS
iVJczAcqmOR+rLHCZnx3GUrKq2udIE6Zb/s2FTzmYHqcSQ66xsn4XzueaCrj9tqUuYIjYnnVM4lL
ux7CgGAwB6moBlUVcDbPZEMJEXXvDE6+oWg3eLGp1S5U7Q8ab0/9laC+c1ncMrgYhBNJ9RhvzimC
/+LPNbdmDQKBgQDleoBdsCDPIpbJVGjkgwN1T6aDPfs+A2lKx0z8Grzmv17HlhYqjy5Jvdx8bulR
0xY81YJ+h8dFD9e9fHdlxpfGj+gtHB8oGzjdN6JWfob6im+XAmg2ftWd1pHx9KBXkpL34NpqleJF
EH7LjGcMjbnceVAM6FEAiPI8BE6RrM91jwKBgQCMzIkzxa0oxKOWfYZVV1qVHS8jt2sZkwafOemt
JWqusMoQ7MubWXJXJdMywFq8752wFciK3pKxviNaumMq9kFoIN4dtfLnEc/mmlRgEORjeDRGvDSd
SAvqVpcrkpknlk64A32mYcHRq8uqB0FtiNuHo6RCChHm9d8bXdUmM5B0CQKBgQCM6xYq8j6jlHUO
O2SSdxXHk1sImyZO5Z9iCVNwOScpd/lHDRadmgFtzUa5rw5ebgbo4qBY/R5Ufa8ZMHbNrA+GItcL
5IoJgfYAeuqYvOg8sIhoLlU6qdaaL6q972ALhvnzeEQIUfR6Pu/uJVEet2WcS27qDju33WELlAV/
laRsZwKBgBzjfllho66+JLamWnthlDHqgEKZDiZF+1fZipOITd7jaA3W8teGc8v9YmSABG4b9IGd
M8XtAFeDYN/MHMKRq+nmLF6hvEQYHUgqYGZGkxX2HcKnRHUssbUOTWJynvRVNPL/k9g9q0d6PeSS
DaE3OO3AUN8voDBaHDII1YscbEBg
-----END PRIVATE KEY-----
`

const decryptedText = '123'
const encryptedText =
  'qgH/VZ3uWNFTHWztprcuZY7kXtQiZ58PVYn4jj24srjmfD7d5ugq94A6gwYXHEuIpkGVDPvmY4MG2TfbOVw3jHP4P/86539QxGP3Dd7mUfw4K22zrPbwFm1PUZrjU+iiACb4ni8dri6MmXVJuvlKoUi0vZYtCeOhDH/m9RoI0K/fg6MrpxKVgZiCH9qGa6cR3woyfC1PuTWFsnWDbmU8hRnPsmNw9wyPtMVzEwSJRnF07vTsHDMLXSxQGJmGF/zJ5iBsXLHeOMZ44YPrg76KJkcOMAwmFRYSh+zlDilHCSZn4wFTAidwx13iBnigkvUmPhs8aADseb+muNLBm2hkvQ=='

const aesKey = 'MTIzNDU2Nzg5YWJjZGVmZw=='
const iv = 'MDEyMzQ1Njc4OTAxMjM0YQ=='
const decryptedAes = 'hello'
const encryptedAesCBC = '4zbNfntuHPrHtPvhEVC10Q=='
const encryptedAesECB = 't3W/GjqldI8hPHvB7SP4AA=='

export const runCryptoTests = async (): Promise<string[]> => {
  const passed: string[] = []
  const assertEqual = (name: string, actual: string, expected: string) => {
    if (actual !== expected) throw new Error(`${name}: expected ${expected}, received ${actual}`)
    passed.push(name)
  }

  assertEqual(
    'RSA OAEP-SHA1 fixed decrypt',
    await rsaDecrypt('RSA_PKCS1_OAEP_PADDING', encryptedText, privateKey, 'utf-8'),
    decryptedText
  )

  const generatedKeys = await generateRsaKey()
  const generatedCipher = await rsaEncrypt('RSA_PKCS1_OAEP_PADDING', 'Z2VuZXJhdGVkIGtleSB0ZXN0', generatedKeys.publicKey)
  assertEqual(
    'generated RSA keypair Base64 round trip',
    await rsaDecrypt('RSA_PKCS1_OAEP_PADDING', generatedCipher, generatedKeys.privateKey),
    'Z2VuZXJhdGVkIGtleSB0ZXN0'
  )

  const rawRsaPlaintext = `${'A'.repeat(340)}AQ==`
  const rawRsaCipher = await rsaEncrypt('RSA_NO_PADDING', rawRsaPlaintext, generatedKeys.publicKey)
  assertEqual(
    'RSA_NO_PADDING round trip',
    await rsaDecrypt('RSA_NO_PADDING', rawRsaCipher, generatedKeys.privateKey),
    rawRsaPlaintext
  )

  let invalidModeRejected = false
  try {
    await aesEncrypt('invalid' as AnyListen.ExtensionVM.AES_MODE, 'aGVsbG8=', aesKey, iv)
  } catch {
    invalidModeRejected = true
  }
  if (!invalidModeRejected) throw new Error('Unsupported AES mode was accepted')
  passed.push('unsupported AES mode rejected')

  for (const mode of ['AES/CBC/PKCS7Padding', 'AES/ECB/NoPadding', 'AES']) {
    let rejected = false
    try {
      await aesEncrypt(mode as AnyListen.ExtensionVM.AES_MODE, 'aGVsbG8=', aesKey, iv)
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes('Unsupported AES mode')) throw error
      rejected = true
    }
    if (!rejected) throw new Error(`Unsupported AES mode was accepted: ${mode}`)
  }
  for (const mode of ['RSA/ECB/OAEPWithSHA1AndMGF1Padding', 'RSA/ECB/NoPadding']) {
    let rejected = false
    try {
      await rsaEncrypt(mode as AnyListen.ExtensionVM.RSA_PADDING, 'aGVsbG8=', generatedKeys.publicKey)
    } catch (error) {
      if (!(error instanceof Error) || !error.message.includes('Unsupported RSA padding mode')) throw error
      rejected = true
    }
    if (!rejected) throw new Error(`Unsupported RSA mode was accepted: ${mode}`)
  }
  passed.push('legacy transformation inputs rejected')

  assertEqual(
    'AES-CBC fixed decrypt',
    await aesDecrypt('CBC_128_PKCS7Padding', encryptedAesCBC, aesKey, iv, 'utf-8'),
    decryptedAes
  )
  assertEqual('AES-CBC deterministic encrypt', await aesEncrypt('CBC_128_PKCS7Padding', 'aGVsbG8=', aesKey, iv), encryptedAesCBC)
  assertEqual(
    'AES-ECB legacy alias decrypt',
    await aesDecrypt('ECB_128_NoPadding', encryptedAesECB, aesKey, '', 'utf-8'),
    decryptedAes
  )
  assertEqual('AES-ECB legacy alias encrypt', await aesEncrypt('ECB_128_NoPadding', 'aGVsbG8=', aesKey, ''), encryptedAesECB)

  const hashText = 'any-listen crypto test'
  const hashTextBase64 = 'YW55LWxpc3RlbiBjcnlwdG8gdGVzdA=='
  const hashes = [
    ['MD5 Base64 input', await md5(hashTextBase64), 'd61dc78be7b99927416e23a2328e019f'],
    ['MD5 UTF-8 input', await md5(hashText, 'utf-8'), 'd61dc78be7b99927416e23a2328e019f'],
    ['SHA-1 Base64 input', await sha1(hashTextBase64), '107313343c15ce165610aba279a6b57983977891'],
    ['SHA-1 UTF-8 input', await sha1(hashText, 'utf-8'), '107313343c15ce165610aba279a6b57983977891'],
    ['SHA-256 Base64 input', await sha256(hashTextBase64), '6233d2bb63a4d56ffddbe2d8e996044892ab1537f0ecdc71a56d83a54f70552b'],
    ['SHA-256 UTF-8 input', await sha256(hashText, 'utf-8'), '6233d2bb63a4d56ffddbe2d8e996044892ab1537f0ecdc71a56d83a54f70552b'],
    [
      'SHA-512 Base64 input',
      await sha512(hashTextBase64),
      'd72d0d8aa795658e02ceaee5d84654a11bf794c0ed04dffe69af46bf3056a08aa7c3a52adc777da78e639b2c48aafb1029b4be3fe3047c21e6a5f4a0d3cf8fa4',
    ],
    [
      'SHA-512 UTF-8 input',
      await sha512(hashText, 'utf-8'),
      'd72d0d8aa795658e02ceaee5d84654a11bf794c0ed04dffe69af46bf3056a08aa7c3a52adc777da78e639b2c48aafb1029b4be3fe3047c21e6a5f4a0d3cf8fa4',
    ],
  ] as const
  for (const [name, actual, expected] of hashes) assertEqual(name, actual, expected)

  assertEqual('Base64 decode UTF-8 fixed', await base64Decode('5L2g5aW9IPCfmIA='), '你好 😀')
  assertEqual('Base64 decode ASCII fixed', await base64Decode('YW55LWxpc3Rlbg=='), 'any-listen')
  assertEqual('Base64 decode empty input', await base64Decode(''), '')

  let invalidBase64Rejected = false
  try {
    await base64Decode('not*base64')
  } catch {
    invalidBase64Rejected = true
  }
  if (!invalidBase64Rejected) throw new Error('Invalid Base64 input was accepted')
  passed.push('invalid Base64 input rejected')

  const random = await randomBytes(32)
  if (!/^(?:[A-Za-z0-9+/]{4}){10}[A-Za-z0-9+/]{3}=$/.test(random)) {
    throw new Error(`randomBytes(32): unexpected Base64 output ${random}`)
  }
  passed.push('randomBytes Base64 length')

  const uuid = await randomUUID()
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid)) {
    throw new Error(`randomUUID(): invalid RFC 4122 version 4 UUID ${uuid}`)
  }
  const nextUuid = await randomUUID()
  if (uuid === nextUuid) throw new Error('randomUUID(): repeated consecutive UUID')
  passed.push('randomUUID RFC 4122 version 4 and uniqueness')

  return passed
}
