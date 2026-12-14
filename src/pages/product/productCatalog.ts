import { filterProducts } from './productFilters'
import type { ProductFilterValues } from './productFilters'
import type { ProductChanges } from '@/type/product'
import type { useLazyGetProductDirectoryQuery, useLazyGetProductsQuery } from '@/services/productsApi'

interface BatchQuery {
  skip: number
  limit: number
  search: string
  filters: ProductFilterValues
  changes: ProductChanges
  getProducts: ReturnType<typeof useLazyGetProductsQuery>[0]
  getDirectory: ReturnType<typeof useLazyGetProductDirectoryQuery>[0]
  signal: AbortSignal
}

export async function fetchProductPage({
  skip, limit, search, filters, changes, getProducts, getDirectory, signal,
}: BatchQuery) {
  const source = {
    category: filters.category,
    modifiedAfter: filters.modifiedAfter ? filters.modifiedAfter + 'Z' : undefined,
    modifiedBefore: filters.modifiedBefore ? filters.modifiedBefore + 'Z' : undefined,
  }
  const { sortBy, order } = filters
  const hasLocalChanges = changes.added.length || changes.removed.length || Object.keys(changes.updated).length
  const sortField = sortBy === 'createdAt' || sortBy === 'updatedAt' ? 'meta.' + sortBy : sortBy || undefined

  if (!search.trim() && !hasLocalChanges) {
    return getProducts({
      ...source, limit, skip, sortBy: sortField, order: sortField ? order : undefined,
    }, true).unwrap()
  }

  // Searches share the same directory even if the search text changes mid-request.
  const indexed = await getDirectory(source, true).unwrap()
  signal.throwIfAborted()
  const positions = new Map(indexed.map((product, position) => [product.id, position]))
  const removed = new Set(changes.removed)
  const updated = Object.values(changes.updated)
  const catalog = [
    ...indexed.map((product) => ({ ...product, ...changes.updated[product.id] })),
    ...updated.filter((product) => !positions.has(product.id)),
  ].sort((a, b) => a.id - b.id)
  const eligible = [...changes.added, ...catalog].filter((product) => !removed.has(product.id))
  const matching = filterProducts(eligible, search, filters)
  const visible = matching.slice(skip, skip + limit)

  const offsets = visible
    .filter((product) => !changes.updated[product.id])
    .flatMap((product) => {
      const position = positions.get(product.id)
      return position === undefined ? [] : [position]
    })
    .sort((a, b) => a - b)

  // Consecutive rows can be fetched together with a single limit/skip request.
  const ranges: { skip: number; limit: number }[] = []
  for (const position of offsets) {
    const last = ranges.at(-1)
    if (last && position === last.skip + last.limit) last.limit += 1
    else ranges.push({ skip: position, limit: 1 })
  }
  const pages = await Promise.all(ranges.map(({ skip, limit }) =>
    getProducts({ ...source, limit, skip }, true).unwrap(),
  ))
  const details = new Map(pages.flatMap(page => page.products.map((product) => [product.id, product] as const)))
  return { products: visible.map((product) => details.get(product.id) ?? product), total: matching.length }
}
