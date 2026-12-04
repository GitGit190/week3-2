import type { ProductRecord } from './type/product'

export const productSortOptions = {
  id: ['Product ID', (product) => product.id],
  title: ['Product name', (product) => product.title],
  category: ['Category', (product) => product.category],
  brand: ['Brand', (product) => product.brand],
  price: ['Price', (product) => product.price],
  stock: ['In stock', (product) => product.stock],
  rating: ['Rating', (product) => product.rating],
  discountPercentage: ['Discount', (product) => product.discountPercentage],
  sku: ['SKU', (product) => product.sku],
  weight: ['Weight', (product) => product.weight],
  availabilityStatus: ['Availability', (product) => product.availabilityStatus],
  minimumOrderQuantity: ['Minimum order quantity', (product) => product.minimumOrderQuantity],
  createdAt: ['Created date', (product) => product.meta?.createdAt],
  updatedAt: ['Last modified date', (product) => product.meta?.updatedAt],
} satisfies Record<string, [string, (product: ProductRecord) => string | number | undefined]>

export interface ProductFilterValues {
  category: string
  modifiedAfter: string
  modifiedBefore: string
  sortBy: '' | keyof typeof productSortOptions
  order: 'asc' | 'desc'
  pageSize: number
}

export const defaultProductFilters: ProductFilterValues = {
  category: '',
  modifiedAfter: '',
  modifiedBefore: '',
  sortBy: '',
  order: 'asc',
  pageSize: 10,
}

export function filterProducts(products: ProductRecord[], search: string, filters: ProductFilterValues) {
  const query = search.trim().toLowerCase()
  const after = filters.modifiedAfter ? Date.parse(`${filters.modifiedAfter}Z`) : -Infinity
  const before = filters.modifiedBefore ? Date.parse(`${filters.modifiedBefore}Z`) : Infinity

  const results = products.filter((product) => {
    if (filters.category && product.category !== filters.category) return false
    if (filters.modifiedAfter || filters.modifiedBefore) {
      const modified = Date.parse(product.meta?.updatedAt ?? '')
      if (!(modified >= after && modified <= before)) return false
    }

    return !query || [product.title, product.description, product.category, product.brand, ...(product.tags ?? [])]
      .some((value) => value?.toLowerCase().includes(query))
  })

  if (!filters.sortBy) return results

  const [, getValue] = productSortOptions[filters.sortBy]
  const direction = filters.order === 'asc' ? 1 : -1
  return results.sort((a, b) => {
    const first = getValue(a)
    const second = getValue(b)
    if (first == null) return second == null ? 0 : 1
    if (second == null) return -1
    const comparison = typeof first === 'number' && typeof second === 'number'
      ? first - second
      : String(first).localeCompare(String(second))
    return comparison * direction
  })
}
