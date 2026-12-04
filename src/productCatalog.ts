import api from './axios/axios'
import { filterProducts } from './productFilters'
import type { ProductFilterValues } from './productFilters'
import type { ProductRecord, ProductsResponse } from './type/product'

export interface ProductChanges {
  added: ProductRecord[]
  updated: Record<number, ProductRecord>
  removed: number[]
}

export interface ProductIndexCache {
  current: { key: string; products: ProductRecord[] } | null
}

interface PageQuery {
  page: number
  search: string
  filters: ProductFilterValues
  changes: ProductChanges
  index: ProductIndexCache
  signal: AbortSignal
}

// This projection has the fields needed to match and order rows without downloading their detail data.
const indexFields = 'id,title,description,category,price,stock,tags,brand,discountPercentage,rating,sku,weight,availabilityStatus,minimumOrderQuantity,meta'
const indexPageSize = 100

export async function fetchProductPage({ page, search, filters, changes, index, signal }: PageQuery) {
  const endpoint = filters.category ? '/products/category/' + encodeURIComponent(filters.category) : '/products'
  const dates = {
    modifiedAfter: filters.modifiedAfter ? filters.modifiedAfter + 'Z' : undefined,
    modifiedBefore: filters.modifiedBefore ? filters.modifiedBefore + 'Z' : undefined,
  }
  const { pageSize, sortBy, order } = filters
  const offset = pageSize ? (page - 1) * pageSize : 0
  const hasLocalChanges = changes.added.length || changes.removed.length || Object.keys(changes.updated).length
  const sortField = sortBy === 'createdAt' || sortBy === 'updatedAt' ? 'meta.' + sortBy : sortBy || undefined

  if (!search.trim() && !hasLocalChanges) {
    const { data } = await api.get<ProductsResponse>(endpoint, {
      params: { limit: pageSize, skip: offset, ...dates, sortBy: sortField, order: sortField ? order : undefined },
      signal,
    })
    return { products: data.products, total: data.total }
  }

  // DummyJSON cannot combine this app's search fields or browser-only writes in its pagination totals.
  const key = JSON.stringify([endpoint, dates])
  if (index.current?.key !== key) {
    const products: ProductRecord[] = []
    let total: number
    do {
      const { data } = await api.get<ProductsResponse<ProductRecord>>(endpoint, {
        params: { limit: indexPageSize, skip: products.length, ...dates, select: indexFields },
        signal,
      })
      products.push(...data.products)
      total = data.products.length ? data.total : products.length
    } while (products.length < total)
    signal.throwIfAborted()
    index.current = { key, products }
  }

  const indexed = index.current.products
  const positions = new Map(indexed.map((product, position) => [product.id, position]))
  const removed = new Set(changes.removed)
  const updated = Object.values(changes.updated)
  const catalog = [
    ...indexed.map((product) => ({ ...product, ...changes.updated[product.id] })),
    ...updated.filter((product) => !positions.has(product.id)),
  ].sort((a, b) => a.id - b.id)
  const eligible = [...changes.added, ...catalog].filter((product) => !removed.has(product.id))
  const matching = filterProducts(eligible, search, filters)
  const visible = pageSize ? matching.slice(offset, offset + pageSize) : matching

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
    api.get<ProductsResponse>(endpoint, { params: { limit, skip, ...dates }, signal }),
  ))
  const details = new Map(pages.flatMap(({ data }) => data.products.map((product) => [product.id, product] as const)))
  return { products: visible.map((product) => details.get(product.id) ?? product), total: matching.length }
}
