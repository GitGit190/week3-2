import { createSlice } from '@reduxjs/toolkit'
import { authApi } from '@/services/authApi'
import { sessionExpired, tokensRenewed } from '@/services/baseApi'
import { readSession } from '@/store/authStorage'
import type { RootState } from '@/store/store'
import type { AuthTokens, AuthUser } from '@/type/auth'

interface AuthState {
  user: AuthUser | null
  tokens: AuthTokens | null
  status: 'checking' | 'authenticated' | 'unauthenticated' | 'error'
  checkId: string | null
}

const signedOut: AuthState = { user: null, tokens: null, status: 'unauthenticated', checkId: null }

function initialState(): AuthState {
  const tokens = readSession()
  return tokens ? { ...signedOut, tokens, status: 'checking' } : signedOut
}

const profile = authApi.endpoints.getCurrentUser

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: () => signedOut,
  },
  extraReducers: builder => {
    builder.addCase(sessionExpired, () => signedOut)
    builder.addCase(tokensRenewed, (state, { payload }) => {
      state.tokens = payload
    })
    builder.addMatcher(authApi.endpoints.login.matchFulfilled, (_state, { payload }) => {
      const { user, ...tokens } = payload
      return { user, tokens, status: 'authenticated', checkId: null }
    })
    builder.addMatcher(profile.matchPending, (state, { meta }) => {
      if (!state.tokens) return
      // Keep the current page mounted during background renewal.
      if (state.status !== 'authenticated') state.status = 'checking'
      state.checkId = meta.requestId
    })
    builder.addMatcher(profile.matchFulfilled, (state, { meta, payload }) => {
      if (state.checkId !== meta.requestId) return
      state.checkId = null
      state.user = payload
      state.status = 'authenticated'
    })
    builder.addMatcher(profile.matchRejected, (state, { meta, payload }) => {
      if (state.checkId !== meta.requestId) return
      const status = payload?.status
      if (status === 400 || status === 401 || status === 403) return signedOut
      state.checkId = null
      state.status = 'error'
    })
  },
})

export const { logout } = authSlice.actions
export const selectCurrentUser = (state: RootState) => state.auth.user
export const selectAuthStatus = (state: RootState) => state.auth.status
export const selectIsAuthenticated = (state: RootState) => selectAuthStatus(state) === 'authenticated'
export default authSlice.reducer
