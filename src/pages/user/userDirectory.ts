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
  const query = search.trim()
  if (!changes.added.length && !changes.removed.length && !Object.keys(changes.updated).length) {
    const { data } = await api.get<UsersResponse<UserListItem>>(query ? '/users/search' : '/users', {
      params: { limit, skip, select: userFields, q: query || undefined },
      signal,
    })
    return { users: data.users, total: data.total }
  }

  // DummyJSON simulates writes. Use the projected directory to keep local rows and counts consistent.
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
  const needle = query.toLowerCase()
  const users = [...changes.added, ...directory.current.map((user) => changes.updated[user.id] ?? user)]
    .filter((user) => !removed.has(user.id) && [
      `${user.firstName} ${user.lastName}`, user.username, user.email, user.phone, user.company?.name,
    ].some((value) => value?.toLowerCase().includes(needle)))
  return { users: users.slice(skip, skip + limit), total: users.length }
}
