import api from '../../axios/axios'
import { tableScrollConfig } from '../../tableScrollConfig'
import type { UserAddress, UserListItem, UsersResponse } from '../../type/user'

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
    if (saved) {
      const changes = JSON.parse(saved) as Partial<UserChanges> | null
      if (changes && Array.isArray(changes.added) && Array.isArray(changes.removed)
        && changes.updated && typeof changes.updated === 'object' && !Array.isArray(changes.updated)) {
        return { added: changes.added, removed: changes.removed, updated: changes.updated }
      }
    }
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
  skip: number,
  limit: number,
  search: string,
  changes: UserChanges,
  directory: { current: UserListItem[] | null },
  signal: AbortSignal,
) {
  const query = search.trim().toLowerCase().replace(/\s+/g, ' ')
  if (!query && !changes.added.length && !changes.removed.length && !Object.keys(changes.updated).length) {
    const { data } = await api.get<UsersResponse<UserListItem>>('/users', {
      params: { limit, skip, select: userFields },
      signal,
    })
    return { users: data.users, total: data.total }
  }

  // Search by full name or email and apply simulated writes before slicing the results.
  if (!directory.current) {
    const users: UserListItem[] = []
    let total: number
    do {
      const { data } = await api.get<UsersResponse<UserListItem>>('/users', {
        params: { limit: tableScrollConfig.indexLimit, skip: users.length, select: userFields },
        signal,
      })
      users.push(...data.users)
      total = data.users.length ? data.total : users.length
    } while (users.length < total)
    signal.throwIfAborted()
    directory.current = users
  }
  const removed = new Set(changes.removed)
  const users = [...changes.added, ...directory.current.map((user) => changes.updated[user.id] ?? user)]
    .filter((user) => !removed.has(user.id) && (!query
      || `${user.firstName} ${user.lastName}`.toLowerCase().includes(query)
      || user.email?.toLowerCase().includes(query)))
  return { users: users.slice(skip, skip + limit), total: users.length }
}
