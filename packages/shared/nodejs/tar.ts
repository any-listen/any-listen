import type { ExtractOptions } from 'tar'

export const unpack = async (filePath: string, dist: string, opts?: ExtractOptions) => {
  const { extract } = await import('tar')

  return extract({
    file: filePath,
    cwd: dist,
    ...(opts ?? {}),
  })
}
