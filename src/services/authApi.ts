import { baseApi } from './baseApi'
import { authUserSchema, sessionSchema, type AuthUser, type AuthSession, type SignupResponse } from '@/type/auth'

type LoginInput = { username: string; password: string }
type SignupInput = Pick<SignupResponse, 'firstName' | 'lastName' | 'email'>

export const authApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    login: builder.mutation<AuthSession, LoginInput>({
      query: data => ({ url: '/auth/login', method: 'POST', data }),
      transformResponse: (data: { accessToken: string; refreshToken?: string }) =>
        sessionSchema.parse({ ...data, user: data }),
    }),
    getCurrentUser: builder.query<AuthUser, void>({
      query: () => ({ url: '/me' }),
      transformResponse: (data: unknown) => authUserSchema.parse(data),
      keepUnusedDataFor: 0,
    }),
    signup: builder.mutation<SignupResponse, SignupInput>({
      query: data => ({ url: '/users/add', method: 'POST', data }),
    }),
  }),
})

export const { useLoginMutation, useSignupMutation } = authApi
