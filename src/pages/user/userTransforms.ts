import type { UserAddress, UserChanges, UserProfile, UserTableRow } from '@/type/user'

export function formatUserAddress(address?: Partial<UserAddress>) {
  return [address?.address, address?.city, address?.state, address?.country].filter(Boolean).join(', ')
}

export function normalizeUserSearch(search: string) {
  return search.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function toUserTableRows(users: Partial<UserProfile>[]): UserTableRow[] {
  if (!users.every((user): user is UserTableRow => typeof user.id === 'number')) {
    throw new Error('A user row is missing its ID.')
  }
  return users
}

export function getUserPage(users: UserTableRow[], changes: UserChanges, query: string, skip: number, limit: number) {
  const removed = new Set(changes.removed)
  const matching = [...changes.added, ...users.map(user => changes.updated[user.id] ?? user)]
    .filter(user => !removed.has(user.id) && (!query
      || [user.firstName, user.lastName].filter(Boolean).join(' ').toLowerCase().includes(query)
      || user.email?.toLowerCase().includes(query)))

  return { rows: matching.slice(skip, skip + limit), total: matching.length }
}
