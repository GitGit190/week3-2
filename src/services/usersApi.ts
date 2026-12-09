import { axiosBaseQuery, baseApi } from './baseApi'
import { tableScrollConfig } from '@/tableScrollConfig'
import type { PostAuthor } from '@/type/post'
import type { UserInput, UserListItem, UserProfile, UsersResponse } from '@/type/user'

const userFields = 'id,firstName,lastName,age,gender,email,phone,username,role,address,company,image'
const profileFields = 'maidenName,birthDate,bloodGroup,height,weight,eyeColor,hair,university,bank'
const authorFields = 'id,firstName,lastName,username,image'
const activeAuthorRequests = new Set<Promise<unknown>>()
const authorRequestLimit = 3

function fetchPage(skip: number, limit: number, signal: AbortSignal) {
  return axiosBaseQuery<UsersResponse<UserListItem>>({
    url: '/users',
    params: { skip, limit, select: userFields },
  }, { signal })
}

export const usersApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getUsers: builder.query<UsersResponse<UserListItem>, { skip: number; limit: number }>({
      queryFn: ({ skip, limit }, { signal }) => fetchPage(skip, limit, signal),
    }),
    getUserDirectory: builder.query<UserListItem[], void>({
      async queryFn(_arg, { signal }) {
        const users: UserListItem[] = []
        let total: number
        do {
          const result = await fetchPage(users.length, tableScrollConfig.indexLimit, signal)
          if ('error' in result) return result
          const { users: page, total: count } = result.data
          if (!page.length) break
          users.push(...page)
          total = count
        } while (users.length < total)
        return { data: users }
      },
    }),
    getUserProfile: builder.query<UserProfile, number>({
      query: id => ({ url: '/users/' + id, params: { select: userFields + ',' + profileFields } }),
    }),
    getPostAuthor: builder.query<PostAuthor | null, number>({
      async queryFn(id, { signal }) {
        while (activeAuthorRequests.size >= authorRequestLimit && !signal.aborted) {
          await Promise.race(activeAuthorRequests)
        }
        if (signal.aborted) return { error: {} }

        const pending = axiosBaseQuery<PostAuthor>({ url: '/users/' + id, params: { select: authorFields } }, { signal })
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

