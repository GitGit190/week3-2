import { createApi } from '@reduxjs/toolkit/query/react'
import { isAxiosError } from 'axios'
import type { AxiosRequestConfig } from 'axios'
import api from '@/axios/axios'

type RequestError = { status?: number; message?: string }

export async function axiosBaseQuery<T = unknown>(
  config: AxiosRequestConfig,
  { signal }: { signal: AbortSignal },
): Promise<{ data: T } | { error: RequestError }> {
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

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: axiosBaseQuery,
  tagTypes: ['Product', 'User', 'Post'],
  endpoints: () => ({}),
})
