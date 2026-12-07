import type { x } from 'tar'

export const unpack = async (filePath: string, dist: string, opts?: Parameters<typeof x>[0]) => {
  const { x } = await import('tar')
  return x({
    file: filePath,
    C: dist,
    ...(opts ?? {}),
  })
}
