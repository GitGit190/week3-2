import { baseApi } from './baseApi'
import type { PostCommentsResponse } from '@/type/post'

export const commentsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getPostComments: builder.query<PostCommentsResponse, number>({
      query: postId => ({ url: '/posts/' + postId + '/comments' }),
    }),
  }),
})

export const { useGetPostCommentsQuery } = commentsApi
