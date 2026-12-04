import { productSortOptions } from '../productFilters'
import type { ProductFilterValues } from '../productFilters'

interface Props {
  categories: string[]
  filters: ProductFilterValues
  onChange: (filters: ProductFilterValues) => void
  onReset: () => void
}

const pageSizes = [10, 20, 30, 50, 100, 0]

export default function ProductFilters({ categories, filters, onChange, onReset }: Props) {
  return (
    <div className="grid gap-3 rounded-lg border border-divider bg-surface-hover p-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="product-filter-field">
        <label htmlFor="products-filter-category">Category</label>
        <select id="products-filter-category" className="field capitalize" value={filters.category} onChange={(event) => onChange({ ...filters, category: event.target.value })}>
          <option value="">All categories</option>
          {categories.map((category) => <option key={category} value={category}>{category.replaceAll('-', ' ')}</option>)}
        </select>
      </div>
      <div className="product-filter-field">
        <label htmlFor="products-filter-modified-from">Modified from (UTC)</label>
        <input id="products-filter-modified-from" type="datetime-local" step="0.001" className="field min-w-0" value={filters.modifiedAfter} max={filters.modifiedBefore || undefined} onChange={(event) => onChange({ ...filters, modifiedAfter: event.target.value })} />
      </div>
      <div className="product-filter-field">
        <label htmlFor="products-filter-modified-through">Modified through (UTC)</label>
        <input id="products-filter-modified-through" type="datetime-local" step="0.001" className="field min-w-0" value={filters.modifiedBefore} min={filters.modifiedAfter || undefined} onChange={(event) => onChange({ ...filters, modifiedBefore: event.target.value })} />
      </div>
      <div className="product-filter-field">
        <label htmlFor="products-filter-sort-by">Sort by</label>
        <select id="products-filter-sort-by" className="field" value={filters.sortBy} onChange={(event) => onChange({ ...filters, sortBy: event.target.value as ProductFilterValues['sortBy'] })}>
          <option value="">Default order</option>
          {Object.entries(productSortOptions).map(([key, [label]]) => <option key={key} value={key}>{label}</option>)}
        </select>
      </div>
      <div className="product-filter-field">
        <label htmlFor="products-filter-sort-order">Sort order</label>
        <select id="products-filter-sort-order" className="field disabled:opacity-50" disabled={!filters.sortBy} value={filters.order} onChange={(event) => onChange({ ...filters, order: event.target.value as ProductFilterValues['order'] })}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
      <div className="product-filter-field">
        <label htmlFor="products-filter-page-size">Rows per page</label>
        <select id="products-filter-page-size" className="field" value={filters.pageSize} onChange={(event) => onChange({ ...filters, pageSize: Number(event.target.value) })}>
          {pageSizes.map((size) => <option key={size} value={size}>{size || 'All'}</option>)}
        </select>
      </div>
      <div className="sm:col-span-2 lg:col-span-3">
        <button type="button" className="button button-outline" onClick={onReset}>Reset filters</button>
      </div>
    </div>
  )
}
