import type { UserAddress, UserChanges, UserListItem } from '@/type/user'

export function formatUserAddress(address?: Partial<UserAddress>) {
  return [address?.address, address?.city, address?.state, address?.country].filter(Boolean).join(', ')
}

export function normalizeUserSearch(search: string) {
  return search.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function getUserPage(users: UserListItem[], changes: UserChanges, query: string, skip: number, limit: number) {
  const removed = new Set(changes.removed)
  const matching = [...changes.added, ...users.map(user => changes.updated[user.id] ?? user)]
    .filter(user => !removed.has(user.id) && (!query
      || `${user.firstName} ${user.lastName}`.toLowerCase().includes(query)
      || user.email?.toLowerCase().includes(query)))

  return { rows: matching.slice(skip, skip + limit), total: matching.length }
}
