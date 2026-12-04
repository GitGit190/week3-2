import api from './axios/axios'
import type { UserAddress, UserListItem, UsersResponse } from './type/user'

export const userPageSize = 10
export const userFields = 'id,firstName,lastName,age,gender,email,phone,username,role,address,company,image'

export interface UserChanges {
  added: UserListItem[]
  updated: Record<number, UserListItem>
  removed: number[]
}

const storageKey = 'dummyjson-user-changes'

export function readUserChanges(): UserChanges {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) return JSON.parse(saved) as UserChanges
  } catch {
    // A missing or unreadable demo cache falls back to the API.
  }
  return { added: [], updated: {}, removed: [] }
}

export function saveUserChanges(changes: UserChanges) {
  localStorage.setItem(storageKey, JSON.stringify(changes))
}

export function formatUserAddress(address?: Partial<UserAddress>) {
  return [address?.address, address?.city, address?.state, address?.country].filter(Boolean).join(', ')
}

export async function fetchUserPage(
  page: number,
  search: string,
  changes: UserChanges,
  directory: { current: UserListItem[] | null },
  signal: AbortSignal,
) {
  const query = search.trim()
  const skip = (page - 1) * userPageSize
  if (!changes.added.length && !changes.removed.length && !Object.keys(changes.updated).length) {
    const { data } = await api.get<UsersResponse<UserListItem>>(query ? '/users/search' : '/users', {
      params: { limit: userPageSize, skip, select: userFields, q: query || undefined },
      signal,
    })
    return { users: data.users, total: data.total }
  }

  // DummyJSON simulates writes. Use the projected directory to keep local rows and counts consistent.
  if (!directory.current) {
    const { data } = await api.get<UsersResponse<UserListItem>>('/users', {
      params: { limit: 0, select: userFields },
      signal,
    })
    signal.throwIfAborted()
    directory.current = data.users
  }
  const removed = new Set(changes.removed)
  const needle = query.toLowerCase()
  const users = [...changes.added, ...directory.current.map((user) => changes.updated[user.id] ?? user)]
    .filter((user) => !removed.has(user.id) && [
      `${user.firstName} ${user.lastName}`, user.username, user.email, user.phone, user.company?.name,
    ].some((value) => value?.toLowerCase().includes(needle)))
  return { users: users.slice(skip, skip + userPageSize), total: users.length }
}
