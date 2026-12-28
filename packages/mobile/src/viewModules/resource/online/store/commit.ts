import { onlineEvent } from './event'
import { onlineState, type InitState } from './state'

export const updateOnlineState = (patch: Partial<InitState>) => {
  let changed = false

  if (patch.viewType !== undefined && patch.viewType !== onlineState.viewType) {
    onlineState.viewType = patch.viewType
    changed = true
  }
  if (patch.searchType !== undefined && patch.searchType !== onlineState.searchType) {
    onlineState.searchType = patch.searchType
    changed = true
  }
  if (patch.sourceId !== undefined && patch.sourceId !== onlineState.sourceId) {
    onlineState.sourceId = patch.sourceId
    changed = true
  }
  if (patch.query !== undefined && patch.query !== onlineState.query) {
    onlineState.query = patch.query
    changed = true
  }
  if (patch.page !== undefined && patch.page !== onlineState.page) {
    onlineState.page = patch.page
    changed = true
  }
  if (patch.songlistTag !== undefined && patch.songlistTag !== onlineState.songlistTag) {
    onlineState.songlistTag = patch.songlistTag
    changed = true
  }
  if (patch.songlistSort !== undefined && patch.songlistSort !== onlineState.songlistSort) {
    onlineState.songlistSort = patch.songlistSort
    changed = true
  }

  if (changed) onlineEvent.updated()
}
