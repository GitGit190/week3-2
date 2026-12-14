import { axiosBaseQuery, baseApi } from './baseApi'
import { tableScrollConfig } from '@/tableScrollConfig'
import type { PostAuthor } from '@/type/post'
import type { UserInput, UserProfile, UsersResponse } from '@/type/user'

type UserSelection = { fields: readonly (keyof UserProfile)[] }
type GetUsersParams = UserSelection & { skip: number; limit: number }
type GetUserParams = UserSelection & { id: number }

const activeAuthorRequests = new Set<Promise<unknown>>()
const authorRequestLimit = 3

function userPageRequest({ skip, limit, fields }: GetUsersParams) {
  return {
    url: '/users',
    params: { skip, limit, select: fields.join(',') },
  }
}

function userRequest({ id, fields }: GetUserParams) {
  return { url: '/users/' + id, params: { select: fields.join(',') } }
}

export const usersApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getUsers: builder.query<UsersResponse<Partial<UserProfile>>, GetUsersParams>({
      query: userPageRequest,
    }),
    getUserDirectory: builder.query<Partial<UserProfile>[], UserSelection>({
      async queryFn({ fields }, context) {
        const users: Partial<UserProfile>[] = []
        let total: number
        do {
          const config = userPageRequest({ skip: users.length, limit: tableScrollConfig.indexLimit, fields })
          const result = await axiosBaseQuery<UsersResponse<Partial<UserProfile>>>(config, context)
          if ('error' in result) return result
          const { users: page, total: count } = result.data
          if (!page.length) break
          users.push(...page)
          total = count
        } while (users.length < total)
        return { data: users }
      },
    }),
    getUserProfile: builder.query<Partial<UserProfile>, GetUserParams>({
      query: userRequest,
    }),
    getPostAuthor: builder.query<Partial<PostAuthor> | null, { id: number; fields: readonly (keyof PostAuthor)[] }>({
      async queryFn(args, context) {
        const { signal } = context
        while (activeAuthorRequests.size >= authorRequestLimit && !signal.aborted) {
          await Promise.race(activeAuthorRequests)
        }
        if (signal.aborted) return { error: {} }

        const pending = axiosBaseQuery<Partial<PostAuthor>>(userRequest(args), context)
        activeAuthorRequests.add(pending)
        try {
          const result = await pending
          return 'error' in result && result.error.status === 404 ? { data: null } : result
        } finally {
          activeAuthorRequests.delete(pending)
        }
      },
    }),
    addUser: builder.mutation<unknown, UserInput>({
      query: data => ({ url: '/users/add', method: 'POST', data }),
    }),
    updateUser: builder.mutation<unknown, { id: number; input: UserInput }>({
      query: ({ id, input }) => ({ url: '/users/' + id, method: 'PATCH', data: input }),
    }),
    deleteUser: builder.mutation<unknown, number>({
      query: id => ({ url: '/users/' + id, method: 'DELETE' }),
    }),
  }),
})

export const {
  useLazyGetUsersQuery, useLazyGetUserDirectoryQuery, useGetUserProfileQuery, useGetPostAuthorQuery,
  useAddUserMutation, useUpdateUserMutation, useDeleteUserMutation,
} = usersApi
