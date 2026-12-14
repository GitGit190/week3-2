import type { ProductChanges } from '@/type/product'

const storageKey = 'dummyjson-product-changes'

export function readProductChanges(): ProductChanges {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) {
      const changes = JSON.parse(saved) as ProductChanges
      if (Array.isArray(changes?.added) && Array.isArray(changes.removed)
        && changes.updated && typeof changes.updated === 'object' && !Array.isArray(changes.updated)) {
        return changes
      }
    }
  } catch {
    // Fall back to the server catalog when local data is unavailable.
  }
  return { added: [], updated: {}, removed: [] }
}

export function saveProductChanges(changes: ProductChanges) {
  localStorage.setItem(storageKey, JSON.stringify(changes))
}
