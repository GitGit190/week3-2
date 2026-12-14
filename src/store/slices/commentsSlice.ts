import { createSelector, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { skipToken } from '@reduxjs/toolkit/query'
import { commentsApi } from '@/services/commentsApi'
import type { RootState } from '@/store/store'

const commentsSlice = createSlice({
  name: 'comments',
  initialState: { postId: null as number | null },
  reducers: {
    readComments(state, { payload }: PayloadAction<number | null>) {
      state.postId = payload
    },
  },
})

export const { readComments } = commentsSlice.actions
export const selectCommentPostId = (state: RootState) => state.comments.postId

const selectCommentsQuery = createSelector(selectCommentPostId, postId =>
  commentsApi.endpoints.getPostComments.select(postId ?? skipToken),
)

export const selectComments = (state: RootState) => selectCommentsQuery(state)(state).data?.comments
export default commentsSlice.reducer
