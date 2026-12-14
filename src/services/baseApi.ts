import { createAction } from '@reduxjs/toolkit'
import type { BaseQueryApi, BaseQueryFn } from '@reduxjs/toolkit/query'
import { tokenExpiry, tokenSchema, type AuthTokens } from '@/type/auth'
import { createApi } from '@reduxjs/toolkit/query/react'
import { isAxiosError } from 'axios'
import type { AxiosRequestConfig } from 'axios'
import api from '@/axios/axios'

type RequestError = { status?: number; message?: string }

type Result<T> = { data: T } | { error: RequestError }

async function sendRequest<T>(
  config: AxiosRequestConfig,
  signal?: AbortSignal,
): Promise<Result<T>> {
  try {
    const { data } = await api.request<T>({ ...config, signal })
    return { data }
  } catch (error) {
    if (isAxiosError<{ message?: string }>(error)) {
      return { error: { status: error.response?.status, message: error.response?.data?.message } }
    }
    return { error: {} }
  }
}

export const tokensRenewed = createAction<AuthTokens>('auth/tokensRenewed')

export const sessionExpired = createAction('auth/sessionExpired')

function getAuth(context: BaseQueryApi) {
  return (context.getState() as { auth: { tokens: AuthTokens | null; status: string } }).auth
}

const unauthorized = { error: { status: 401 } }

// Share a refresh across concurrent requests, including late 401s for the same token pair.
// Cancelling a single query must not abort the refresh for other callers.
const renewals = new WeakMap<AuthTokens, Promise<Result<AuthTokens>>>()

async function renew(tokens: AuthTokens, context: BaseQueryApi): Promise<Result<AuthTokens>> {
  if (getAuth(context).tokens !== tokens) return unauthorized
  if (!tokens.refreshToken) {
    context.dispatch(sessionExpired())
    return unauthorized
  }

  const result = await sendRequest({
    url: '/auth/refresh', method: 'POST', data: { refreshToken: tokens.refreshToken },
  })
  if (getAuth(context).tokens !== tokens) return unauthorized
  if ('error' in result) {
    if ([400, 401, 403].includes(result.error.status ?? 0)) context.dispatch(sessionExpired())
    return result
  }

  const parsed = tokenSchema.safeParse(result.data)
  if (!parsed.success) return { error: {} }
  const renewed = { ...tokens, ...parsed.data }
  context.dispatch(tokensRenewed(renewed))
  return { data: renewed }
}

function refreshOnce(tokens: AuthTokens, context: BaseQueryApi) {
  const pending = renewals.get(tokens)
  if (pending) return pending
  const request = renew(tokens, context).then(result => {
    if ('error' in result) renewals.delete(tokens)
    return result
  })
  renewals.set(tokens, request)
  return request
}

export async function axiosBaseQuery<T = unknown>(
  config: AxiosRequestConfig,
  context: BaseQueryApi,
): Promise<Result<T>> {
  const { endpoint, signal } = context
  if (endpoint === 'login' || endpoint === 'signup') return sendRequest<T>(config, signal)

  const { tokens, status } = getAuth(context)
  if (!tokens || (endpoint !== 'getCurrentUser' && status !== 'authenticated')) return unauthorized

  const send = (current: AuthTokens) => sendRequest<T>({
    ...config,
    url: '/auth' + config.url,
    headers: { ...config.headers, Authorization: 'Bearer ' + current.accessToken },
  }, signal)

  const expiry = tokenExpiry(tokens.accessToken)
  if (!expiry || expiry > Date.now()) {
    const result = await send(tokens)
    if (signal.aborted) return { error: {} }
    if ('data' in result || (result.error.status !== 401 && result.error.status !== 403)) return result
  }

  const refreshed = await refreshOnce(tokens, context)
  if ('error' in refreshed) return refreshed
  if (signal.aborted || getAuth(context).tokens !== refreshed.data) return unauthorized

  const retry = await send(refreshed.data)
  if ('error' in retry && (retry.error.status === 401 || retry.error.status === 403)
    && getAuth(context).tokens === refreshed.data) {
    context.dispatch(sessionExpired())
  }
  return retry
}

const requestWithAuth: BaseQueryFn<AxiosRequestConfig, unknown, RequestError> = axiosBaseQuery

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: requestWithAuth,
  tagTypes: ['Product', 'User', 'Post', 'Cart', 'Comment'],
  endpoints: () => ({}),
})
