import { z } from 'zod'

export const authUserSchema = z.object({
  id: z.number(),
  username: z.string(),
  email: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  gender: z.string(),
  image: z.string(),
})

export type AuthUser = z.infer<typeof authUserSchema>

export const tokenSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1).optional(),
})

export type AuthTokens = z.infer<typeof tokenSchema>
export const sessionSchema = tokenSchema.extend({ user: authUserSchema })

export type AuthSession = z.infer<typeof sessionSchema>

export interface SignupResponse {
  id: number
  firstName: string
  lastName: string
  email: string
}

export function tokenExpiry(token: string) {
  try {
    const payload = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    const { exp } = JSON.parse(atob(payload))
    return typeof exp === 'number' ? exp * 1000 : undefined
  } catch {
    return undefined
  }
}
