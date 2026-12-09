import type { UserChanges } from '@/type/user'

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
    // The API can still supply users when browser storage is unavailable.
  }
  return { added: [], updated: {}, removed: [] }
}

export function saveUserChanges(changes: UserChanges) {
  localStorage.setItem(storageKey, JSON.stringify(changes))
}
