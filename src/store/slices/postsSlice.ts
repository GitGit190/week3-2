import { createSelector, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { postsApi } from '@/services/postsApi'
import type { RootState } from '@/store/store'
import type { Post } from '@/type/post'

const postsSlice = createSlice({
  name: 'posts',
  initialState: { search: '' },
  reducers: {
    readPosts(state, { payload }: PayloadAction<string>) {
      state.search = payload.trim()
    },
  },
})

export const { readPosts } = postsSlice.actions
export const selectPostSearch = (state: RootState) => state.posts.search

const selectFeedQuery = createSelector(selectPostSearch, search => postsApi.endpoints.getPosts.select(search))

export const selectPosts = createSelector(
  (state: RootState) => selectFeedQuery(state)(state).data,
  data => {
    const byId = new Map<number, Post>()
    for (const page of data?.pages ?? []) {
      for (const post of page.posts) byId.set(post.id, post)
    }
    return [...byId.values()]
  },
)

export default postsSlice.reducer
