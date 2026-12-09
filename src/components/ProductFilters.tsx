import { productSortOptions } from '@/pages/product/productFilters'
import type { ProductFilterValues } from '@/pages/product/productFilters'
import SelectField from './SelectField'

const sortOptions = [
  { value: '', label: 'Default order' },
  ...Object.entries(productSortOptions).map(([value, [label]]) => ({ value, label })),
]

const orderOptions = [
  { value: 'asc', label: 'Ascending' },
  { value: 'desc', label: 'Descending' },
]

interface Props {
  categories: string[]
  filters: ProductFilterValues
  onChange: (filters: ProductFilterValues) => void
  onReset: () => void
}

export default function ProductFilters({ categories, filters, onChange, onReset }: Props) {
  return (
    <div className="grid gap-3 rounded-lg border border-divider bg-surface-hover p-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="product-filter-field">
        <label htmlFor="products-filter-category">Category</label>
        <SelectField
          id="products-filter-category"
          value={filters.category}
          options={[{ value: '', label: 'All categories' }, ...categories.map(value => ({
            value,
            label: value.replaceAll('-', ' ').replace(/\b\w/g, letter => letter.toUpperCase()),
          }))]}
          onValueChange={category => onChange({ ...filters, category })}
        />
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
        <SelectField
          id="products-filter-sort-by"
          value={filters.sortBy}
          options={sortOptions}
          onValueChange={sortBy => onChange({ ...filters, sortBy: sortBy as ProductFilterValues['sortBy'] })}
        />
      </div>
      <div className="product-filter-field">
        <label htmlFor="products-filter-sort-order">Sort order</label>
        <SelectField
          id="products-filter-sort-order"
          disabled={!filters.sortBy}
          value={filters.order}
          options={orderOptions}
          onValueChange={order => onChange({ ...filters, order: order as ProductFilterValues['order'] })}
        />
      </div>
      <div className="sm:col-span-2 lg:col-span-3">
        <button type="button" className="button button-outline" onClick={onReset}>Reset filters</button>
      </div>
    </div>
  )
}
