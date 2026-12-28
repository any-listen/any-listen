/* eslint-disable @typescript-eslint/no-unnecessary-condition */
import { services } from '../../resources/shared'
import { findBestMusicMatch } from './matcher'

export const musicSearch = async (
  extensionId: string,
  source: string,
  name: string,
  artist: string,
  page: number,
  limit?: number
): Promise<{
  list: AnyListen.Music.MusicInfoOnline[]
  total: number
  limit: number
  page: number
}> => {
  // console.log(extensionId, source, artist, page, limit)
  if (!name.trim().length) {
    return {
      list: [],
      total: 0,
      limit: limit ?? 10,
      page,
    }
  }
  return services.extensionService
    .resourceAction('musicSearch', {
      extensionId,
      source,
      name,
      artist,
      limit,
      page,
    })
    .then((result) => {
      // console.log(result)
      return {
        list: result.list ?? [],
        total: result.total,
        limit: result.limit ?? limit ?? 10,
        page: result.page ?? 1,
      }
    })
}

export const findMusic = async ({
  extensionId,
  name,
  singer,
  artist,
  albumName,
  interval,
  source: s,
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
  const searchSinger = singer ?? artist ?? ''
  const list = await musicSearch(extensionId, s, name, searchSinger, 1, 20).catch((err) => {
    console.error(err)
    return null
  })
  if (!list) return null
  return findBestMusicMatch(
    list.list,
    {
      name,
      singer: searchSinger,
      albumName,
      interval,
    },
    { strict }
  )
}
