import { baseApi } from './baseApi'
import type { PostsResponse } from '@/type/post'

export const postsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getPosts: builder.infiniteQuery<PostsResponse, string, number>({
      infiniteQueryOptions: {
        initialPageParam: 0,
        getNextPageParam({ posts, total }, _pages, skip) {
          const next = skip + posts.length
          return posts.length && next < total ? next : undefined
        },
      },
      query: ({ queryArg: search, pageParam: skip }) => ({
        url: search ? '/posts/search' : '/posts',
        params: { limit: 10, skip, q: search || undefined },
      }),
    }),
  }),
})

export const { useGetPostsInfiniteQuery } = postsApi
