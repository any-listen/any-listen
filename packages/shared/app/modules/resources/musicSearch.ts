/* eslint-disable @typescript-eslint/no-unnecessary-condition */

import { findMusic as findMusicByExt, musicSearch as musicSearchByExt } from './search/music'

export const musicSearch = async ({
  extensionId,
  source,
  name,
  artist,
  page,
  limit,
}: {
  extensionId: string
  source: string
  name: string
  artist?: string
  page: number
  limit?: number
}): Promise<AnyListen.IPCResource.MusicListResult> => {
  const resLimit = limit ?? 30
  if (!name.trim().length) {
    return {
      list: [],
      total: 0,
      limit: resLimit,
      page: page ?? 1,
    }
  }
  return musicSearchByExt(extensionId, source, name, artist ?? '', page ?? 1, resLimit).then((result) => ({
    list: result.list ?? [],
    total: result.total,
    limit: result.limit ?? resLimit,
    page: result.page ?? 1,
  }))
}

export const findMusic = async ({
  extensionId,
  source,
  name,
  singer,
  artist,
  albumName,
  interval,
  strict = true,
}: {
  extensionId: string
  source: string
  name: string
  singer?: string
  artist?: string
  albumName?: string
  interval?: string | number | null
  strict?: boolean
}): Promise<AnyListen.Music.MusicInfoOnline | null> => {
  return findMusicByExt({
    extensionId,
    source,
    name,
    singer,
    artist,
    albumName,
    interval,
    strict,
  })
}
