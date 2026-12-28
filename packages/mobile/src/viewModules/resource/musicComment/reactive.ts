import { getSourceId } from '@any-listen/common/tools'
import { useSyncExternalStore } from 'react'

import { extensionEvent } from '@/viewModules/extension/store/event'
import { extensionState } from '@/viewModules/extension/store/state'

const buildCommentSources = (): AnyListen.IPCResource.SourceItem[] => {
  const res = extensionState.resourceList.resources
  const searchSources = res.musicSearch ?? []
  const commentSources = res.musicComment ?? []
  const supportSources = new Set<string>()
  for (const s of commentSources) supportSources.add(s.id)
  const sources = searchSources.filter((s) => supportSources.has(s.id))
  return sources.map((s) => ({
    ...s,
    sId: getSourceId(s),
  }))
}

const subscribeCommentSources = (callback: () => void) => extensionEvent.on('resourceListUpdated', callback)

let commentSourcesSnapshot: {
  resourceList: AnyListen.Extension.ResourceList
  list: AnyListen.IPCResource.SourceItem[]
} | null = null
const getCommentSourcesSnapshot = () => {
  const resourceList = extensionState.resourceList
  if (commentSourcesSnapshot?.resourceList === resourceList) return commentSourcesSnapshot.list
  const list = buildCommentSources()
  commentSourcesSnapshot = { resourceList, list }
  return list
}

export const useCommentSources = () => useSyncExternalStore(subscribeCommentSources, getCommentSourcesSnapshot)
