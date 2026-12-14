import { tokenSchema, type AuthTokens } from '@/type/auth'

const sessionKey = 'dummyjson-session'

export function readSession(): AuthTokens | null {
  try {
    const saved = sessionStorage.getItem(sessionKey)?.trim()
    if (!saved) return null
    // Older sessions stored the raw access token under the same key.
    if (!saved.startsWith('{')) return { accessToken: saved }
    return tokenSchema.parse(JSON.parse(saved))
  } catch {
    return null
  }
}

export function saveSession(session: AuthTokens | null) {
  try {
    if (session) sessionStorage.setItem(sessionKey, JSON.stringify(tokenSchema.parse(session)))
    else sessionStorage.removeItem(sessionKey)
  } catch {
    // Redux still supports the current tab when browser storage is disabled.
  }
}
