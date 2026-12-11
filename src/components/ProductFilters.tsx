import { useTranslation } from 'react-i18next'
import { productSortOptions } from '@/pages/product/productFilters'
import type { ProductFilterValues } from '@/pages/product/productFilters'
import SelectField from './SelectField'

interface Props {
  categories: string[]
  filters: ProductFilterValues
  onChange: (filters: ProductFilterValues) => void
  onReset: () => void
}

export default function ProductFilters({ categories, filters, onChange, onReset }: Props) {
  const { t } = useTranslation('products')
  const sortOptions = [
    { value: '', label: t('filters.defaultOrder') },
    ...Object.keys(productSortOptions).map(value => ({ value, label: t('fields.' + value) })),
  ]
  const orderOptions = [
    { value: 'asc', label: t('filters.ascending') },
    { value: 'desc', label: t('filters.descending') },
  ]
  return (
    <div className="grid gap-3 rounded-lg border border-divider bg-surface-hover p-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="product-filter-field">
        <label htmlFor="products-filter-category">{t('fields.category')}</label>
        <SelectField
          id="products-filter-category"
          value={filters.category}
          options={[{ value: '', label: t('filters.allCategories') }, ...categories.map(value => ({
            value,
            label: value.replaceAll('-', ' ').replace(/\b\w/g, letter => letter.toUpperCase()),
          }))]}
          onValueChange={category => onChange({ ...filters, category })}
        />
      </div>
      <div className="product-filter-field">
        <label htmlFor="products-filter-modified-from">{t('filters.from')}</label>
        <input id="products-filter-modified-from" type="datetime-local" step="0.001" className="field min-w-0" value={filters.modifiedAfter} max={filters.modifiedBefore || undefined} onChange={(event) => onChange({ ...filters, modifiedAfter: event.target.value })} />
      </div>
      <div className="product-filter-field">
        <label htmlFor="products-filter-modified-through">{t('filters.through')}</label>
        <input id="products-filter-modified-through" type="datetime-local" step="0.001" className="field min-w-0" value={filters.modifiedBefore} min={filters.modifiedAfter || undefined} onChange={(event) => onChange({ ...filters, modifiedBefore: event.target.value })} />
      </div>
      <div className="product-filter-field">
        <label htmlFor="products-filter-sort-by">{t('filters.sortBy')}</label>
        <SelectField
          id="products-filter-sort-by"
          value={filters.sortBy}
          options={sortOptions}
          onValueChange={sortBy => onChange({ ...filters, sortBy: sortBy as ProductFilterValues['sortBy'] })}
        />
      </div>
      <div className="product-filter-field">
        <label htmlFor="products-filter-sort-order">{t('filters.sortOrder')}</label>
        <SelectField
          id="products-filter-sort-order"
          disabled={!filters.sortBy}
          value={filters.order}
          options={orderOptions}
          onValueChange={order => onChange({ ...filters, order: order as ProductFilterValues['order'] })}
        />
      </div>
      <div className="sm:col-span-2 lg:col-span-3">
        <button type="button" className="button button-outline" onClick={onReset}>{t('filters.reset')}</button>
      </div>
    </div>
  )
}
