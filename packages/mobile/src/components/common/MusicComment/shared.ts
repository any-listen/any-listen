export type CommentType = 'hot' | 'new'

export interface CommentListState {
  isLoading: boolean
  isLoadError: boolean
  page: number
  total: number
  limit: number
  list: AnyListen.Resource.MusicCommentItem[]
}

export const COMMENT_PAGE_LIMIT = 20

export const createCommentListState = (): CommentListState => ({
  isLoading: false,
  isLoadError: false,
  page: 0,
  total: 0,
  limit: COMMENT_PAGE_LIMIT,
  list: [],
})

export const getCommentLoadingKey = (type: CommentType): 'music_comment.hot_loading' | 'music_comment.new_loading' =>
  type === 'hot' ? 'music_comment.hot_loading' : 'music_comment.new_loading'

export const getCommentLoadErrorKey = (type: CommentType): 'music_comment.hot_load_error' | 'music_comment.new_load_error' =>
  type === 'hot' ? 'music_comment.hot_load_error' : 'music_comment.new_load_error'
