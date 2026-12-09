import axios from 'axios'

const instance = axios.create({
  baseURL: import.meta.env.VITE_DUMMYJSON_URL || 'https://dummyjson.com',
  timeout: 15000,
})

export function apiError(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message || fallback
  }
  if (typeof error === 'object' && error && 'status' in error
    && 'message' in error && typeof error.message === 'string') {
    return error.message || fallback
  }
  return fallback
}

export default instance
