import {
  Dirs,
  appendFile,
  copyFile,
  existsFile,
  getExternalStoragePaths,
  getManagedFolders,
  gzipFile,
  hashFile as hash,
  mkdir,
  moveFile,
  packTar,
  readDir,
  readFile,
  readLastLines,
  removeManagedFolder,
  rename,
  selectFile,
  selectManagedFolder,
  statFile as stat,
  unlink,
  unGzipFile,
  unpackTar,
  verifySignatureFile,
  writeFile,
} from '@/shared/nativeModules/fileSystem'
import type { FileType } from '@/shared/nativeModules/fileSystem'

import type { RunIndependently, TestCheck } from './testTypes'

export const runFileSystemChecks = async (check: TestCheck, runIndependently: RunIndependently) => {
  const directory = `${Dirs.CacheDir}/native-module-smoke-${Date.now()}`
  const sourcePath = `${directory}/source.txt`
  const renamedPath = `${directory}/renamed.txt`
  const copiedPath = `${directory}/copied.txt`
  const movedPath = `${directory}/moved.txt`
  const encodedPath = `${directory}/base64.txt`
  const compressedPath = `${directory}/source.txt.gz`
  const expandedPath = `${directory}/expanded.txt`
  const tarPath = `${directory}/source.tar`
  const tarExpandedDirectory = `${directory}/tar-expanded`
  const nestedDirectory = `${directory}/nested`
  const nestedFilePath = `${nestedDirectory}/nested.txt`
  const content = `filesystem-smoke-${Date.now()}`
  const appendedContent = `${content}-appended`

  try {
    await check('filesystem', 'directory constants', async () => {
      if (!Dirs.CacheDir || !Dirs.DocumentDir || !Dirs.MainBundleDir) throw new Error('Required directory constant is empty')
      return Dirs
    })

    await runIndependently('filesystem', 'external storage paths', async () => {
      const allPaths = await getExternalStoragePaths()
      const removablePaths = await getExternalStoragePaths(true)
      const fixedPaths = await getExternalStoragePaths(false)
      const filteredPaths = new Set([...removablePaths, ...fixedPaths])
      if (allPaths.some((path) => !filteredPaths.has(path))) throw new Error('Storage path filters omitted a returned path')
      return { all: allPaths, removable: removablePaths.length, fixed: fixedPaths.length }
    })

    await runIndependently('filesystem', 'persisted folder permissions', async () => {
      const folders = await getManagedFolders()
      if (folders.some((folder) => typeof folder !== 'string')) throw new Error('Invalid persisted folder URI')
      return { count: folders.length, folders }
    })

    await check('filesystem', 'create cache directory', async () => {
      const info = await mkdir(directory)
      if (!info.isDirectory) throw new Error('Created path is not a directory')
      return { path: info.path, isDirectory: info.isDirectory }
    })

    await check('filesystem', 'write and append file', async () => {
      await writeFile(sourcePath, content)
      await appendFile(sourcePath, '-appended')
      const actual = await readFile(sourcePath)
      if (actual !== appendedContent) throw new Error('Append result did not match expected content')
      return actual
    })

    await runIndependently('filesystem', 'Node RSA SHA256 file signature', async () => {
      const signedFilePath = `${directory}/signed.txt`
      const publicKey = [
        '-----BEGIN PUBLIC KEY-----',
        'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA0rggENU2JbXgYGoQBIyqlBJP76mgMKh8',
        '5gRIUsAwoq/Oj7qEoKYX9jqtnRgAwEPIV7aLMQxGryfm9fGlohDcUPtcF6za5l6L9Szd+0McOCxZ',
        'SY98/pPFdTYnBHRHPrHHYqzqs4y5wPqpFFNrt2z312YS4xy3SYHkooNPxL0OscxejeG9KtmXQmMd',
        'ejm2MxOIuItlqGHpdwInlvY8Wm/gOMvBmPVffsMaNB412xSZA25D3gRNZRO6O28+S2pXRdSbmFX6',
        'DLWQ/xRDJW1QnfbtjbAJ7Xo1X1anS/NEKRpZqHidjjWI43rL/LhcIAt45a1MkxpBEO+1yCivaNCF',
        'E5jyQwIDAQAB',
        '-----END PUBLIC KEY-----',
      ].join('\n')
      const signature =
        '651b91da4bbe2b2d2bb5cd8d75e64054ba0d5d0832115b24c2d5c28706a5854797d585b2325e478b1e3fdb6adadf82d84c13a9618f2fe1da88948dd6bb603b8dfcf83aec05354f0fc437942fb1d201d1374dd67f48bfbf49308b13d05e9da1fc8efcbb81d7deb0719af7e41eaa805a5ff2a07b6d818d686a89c7a93db29d63611e73e6b2488a08e48a7cbf54d8faab5cc36e67215256778baa9d9eb91a6c2383a15f98c198cec4faa533a29ad3c57fb182235538e07e1b49140bc537007a4b29ba1b9da4771afdfb56a06c8342fa11bde83d88bd309c75a8a5d2eb58575548ab98b0e5578e4795d501de0c77c02cbcae6082f4a57318e72cb98f8dc3f6c7e15a'
      const signedContent = 'Node.js file signature interoperability\nUTF-8: 你好\n'
      await writeFile(signedFilePath, signedContent)
      if (!(await verifySignatureFile(signedFilePath, publicKey, signature))) throw new Error('Node signature was rejected')
      if (!(await verifySignatureFile(signedFilePath, publicKey.replace(/\n/g, '\r\n'), signature.toUpperCase()))) {
        throw new Error('CRLF PEM or uppercase hexadecimal signature was rejected')
      }
      const alteredSignature = `${signature.startsWith('0') ? '1' : '0'}${signature.slice(1)}`
      if (await verifySignatureFile(signedFilePath, publicKey, alteredSignature)) {
        throw new Error('Altered signature was accepted')
      }
      await appendFile(signedFilePath, 'altered')
      if (await verifySignatureFile(signedFilePath, publicKey, signature)) throw new Error('Altered file was accepted')
      for (const [key, value] of [
        [publicKey, 'invalid'],
        ['invalid key', signature],
      ]) {
        let rejected = false
        try {
          await verifySignatureFile(signedFilePath, key, value)
        } catch {
          rejected = true
        }
        if (!rejected) throw new Error('Invalid public key or signature was not rejected')
      }
      return { nodeSignature: true, alteredFile: false, alteredSignature: false, invalidInputsRejected: true }
    })

    await runIndependently('filesystem', 'read last lines', async () => {
      const lastLinesPath = `${directory}/last-lines.txt`
      const lines = ['首行', 'second line', '三行目', 'fourth line']
      await writeFile(lastLinesPath, `${lines.join('\r\n')}\r\n`)

      const lastTwo = await readLastLines(lastLinesPath, 2)
      const allLines = await readLastLines(lastLinesPath, 10)
      const noLines = await readLastLines(lastLinesPath, 0)
      if (lastTwo !== '三行目\nfourth line') throw new Error(`Unexpected tail result: ${lastTwo}`)
      if (allLines !== lines.join('\n')) throw new Error('Reading more lines than the file contains changed line content')
      if (noLines !== '') throw new Error('A zero line count should return an empty string')

      await writeFile(lastLinesPath, lines.join('\n'))
      const withoutTrailingNewline = await readLastLines(lastLinesPath, 1)
      if (withoutTrailingNewline !== 'fourth line') {
        throw new Error('A file without a trailing newline returned the wrong last line')
      }

      const boundaryPath = `${directory}/last-lines-boundary.txt`
      const boundaryPrefix = 'p'.repeat(1_000)
      const boundarySuffix = 's'.repeat(32_767)
      await writeFile(boundaryPath, `${boundaryPrefix}\r\n${boundarySuffix}`)
      const acrossBufferBoundary = await readLastLines(boundaryPath, 2)
      if (acrossBufferBoundary !== `${boundaryPrefix}\n${boundarySuffix}`) {
        throw new Error('A CRLF split across the read buffer boundary was not handled correctly')
      }

      return { lastTwo, allLines, noLines, withoutTrailingNewline, boundaryLength: acrossBufferBoundary.length }
    })

    await runIndependently('filesystem', 'base64 read and write', async () => {
      const encoded = await readFile(sourcePath, 'base64')
      await writeFile(encodedPath, encoded, 'base64')
      const decoded = await readFile(encodedPath)
      if (decoded !== appendedContent) throw new Error('Base64 round trip changed the content')
      return { encodedLength: encoded.length, restored: decoded === appendedContent }
    })

    await runIndependently('filesystem', 'stat file', async () => {
      const info = await stat(sourcePath)
      if (!info.isFile || info.size !== appendedContent.length || !info.canRead) throw new Error('Unexpected file metadata')
      return { name: info.name, size: info.size, isFile: info.isFile, canRead: info.canRead }
    })

    await runIndependently('filesystem', 'list cache directory', async () => {
      const files = await readDir(directory)
      const found = files.some((file) => file.path === sourcePath)
      if (!found) throw new Error('Created file was not listed in its directory')
      return { entries: files.length, found }
    })

    await runIndependently('filesystem', 'concurrent directory and file operations', async () => {
      const count = 24
      const concurrentDirectory = `${directory}/concurrent`
      const entries = Array.from({ length: count }, (_, index) => {
        const path = `${concurrentDirectory}/directory-${index}`
        return { directory: path, file: `${path}/file-${index}.txt`, content: `${content}-${index}` }
      })
      const waitForAll = async (operations: Array<Promise<unknown>>) => {
        const results = await Promise.allSettled(operations)
        const failures = results.filter((result): result is PromiseRejectedResult => result.status === 'rejected')
        if (failures.length) throw new Error(`${failures.length} concurrent operations failed: ${String(failures[0].reason)}`)
      }

      await mkdir(concurrentDirectory)
      await waitForAll(
        entries.map(async (entry) => {
          const info = await mkdir(entry.directory)
          if (!info.isDirectory || info.path !== entry.directory) throw new Error(`Unexpected directory: ${entry.directory}`)
        })
      )
      await waitForAll(entries.map(async (entry) => writeFile(entry.file, entry.content)))
      await waitForAll([
        ...entries.map(async (entry) => {
          const actual = await readFile(entry.file)
          if (actual !== entry.content) throw new Error(`File content mismatch: ${entry.file}`)
        }),
        ...entries.map(async (entry) => {
          const files = await readDir(entry.directory)
          if (files.length !== 1 || files[0].path !== entry.file || !files[0].isFile) {
            throw new Error(`Unexpected directory listing: ${entry.directory}`)
          }
        }),
        ...Array.from({ length: 4 }, async () => {
          const directories = await readDir(concurrentDirectory)
          const paths = new Set(directories.filter((entry) => entry.isDirectory).map((entry) => entry.path))
          if (paths.size !== count || entries.some((entry) => !paths.has(entry.directory))) {
            throw new Error('Concurrent directory listing omitted or duplicated entries')
          }
        }),
      ])
      return { directories: count, files: count, directoryReads: count + 4 }
    })

    for (const [algorithm, expectedLength] of [
      ['md5', 32],
      ['sha1', 40],
      ['sha256', 64],
      ['sha512', 128],
    ] as const) {
      await runIndependently('filesystem', `${algorithm.toUpperCase()} hash`, async () => {
        const digest = await hash(sourcePath, algorithm)
        if (digest.length !== expectedLength || !/^[\da-f]+$/i.test(digest)) throw new Error(`Unexpected ${algorithm} digest`)
        return digest
      })
    }

    await runIndependently('filesystem', 'copy file', async () => {
      await copyFile(sourcePath, copiedPath)
      const actual = await readFile(copiedPath)
      if (actual !== appendedContent) throw new Error('Copied file content differs from the source')
      return { exists: await existsFile(copiedPath), contentMatches: actual === appendedContent }
    })

    await runIndependently('filesystem', 'rename file', async () => {
      const renamed = await rename(sourcePath, 'renamed.txt')
      if (!renamed || !(await existsFile(renamedPath))) throw new Error('File rename failed')
      return { renamed, path: renamedPath }
    })

    await runIndependently('filesystem', 'move file', async () => {
      const moved = await moveFile(renamedPath, movedPath)
      const sourceExists = await existsFile(renamedPath)
      const targetContent = await readFile(movedPath)
      if (!moved || sourceExists || targetContent !== appendedContent) {
        throw new Error('File move did not preserve content or remove source')
      }
      return { moved, sourceExists, targetExists: await existsFile(movedPath) }
    })

    await runIndependently('filesystem', 'gzip and ungzip file', async () => {
      await gzipFile(movedPath, compressedPath)
      await unGzipFile(compressedPath, expandedPath)
      const restored = await readFile(expandedPath)
      if (restored !== appendedContent) throw new Error('File compression round trip changed content')
      return { compressedSize: (await stat(compressedPath)).size, restored: restored === appendedContent }
    })

    await runIndependently('filesystem', 'pack and unpack tar', async () => {
      await packTar(movedPath, tarPath)
      await mkdir(tarExpandedDirectory)
      await unpackTar(tarPath, tarExpandedDirectory)
      const restored = await readFile(`${tarExpandedDirectory}/moved.txt`)
      if (restored !== appendedContent) throw new Error('Tar round trip changed content')
      return { restored: restored === appendedContent }
    })

    await runIndependently('filesystem', 'remove nested directory', async () => {
      await mkdir(nestedDirectory)
      await writeFile(nestedFilePath, content)
      const removed = await unlink(nestedDirectory)
      const exists = await existsFile(nestedDirectory)
      if (!removed || exists) throw new Error('Recursive directory removal failed')
      return { removed, exists }
    })
  } finally {
    await check('filesystem', 'clean temporary directory', async () => {
      const removed = await unlink(directory)
      const exists = await existsFile(directory)
      if (exists) throw new Error('Temporary test directory still exists after cleanup')
      return { removed, exists }
    }).catch(() => undefined)
  }
}

export const runSelectFileTest = async (check: TestCheck) => {
  await check('filesystem', 'select file (interactive)', async () => {
    const file = (await selectFile({ mimeTypes: ['*/*'] })) as FileType | null
    if (!file) return { cancelled: true }
    return { cancelled: false, name: file.name, path: file.path, size: file.size, mimeType: file.mimeType }
  })
}

export const runManagedFolderTest = async (check: TestCheck) => {
  await check('filesystem', 'select and release folder permission (interactive)', async () => {
    const folder = (await selectManagedFolder(true)) as FileType | null
    if (!folder) return { cancelled: true }
    const grantedUri = folder.path
    try {
      const permissionsAfterGrant = await getManagedFolders()
      if (!permissionsAfterGrant.includes(grantedUri)) throw new Error('Selected folder permission was not persisted')
      await removeManagedFolder(grantedUri)
      const permissionsAfterRelease = await getManagedFolders()
      if (permissionsAfterRelease.includes(folder.path)) throw new Error('Folder permission was not released')
      return { cancelled: false, path: folder.path, permissionReleased: true }
    } finally {
      const currentPermissions = await getManagedFolders()
      if (currentPermissions.includes(grantedUri)) await removeManagedFolder(grantedUri)
    }
  })
}
