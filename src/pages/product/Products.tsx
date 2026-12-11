import { Trans, useTranslation } from 'react-i18next'
import "./product.css"
import { useCallback, useEffect, useRef, useState } from 'react'
import api from '@/axios/axios'
import EditIcon from '@/assets/edit.svg?react'
import FilterIcon from '@/assets/filter.svg?react'
import PlusIcon from '@/assets/plus.svg?react'
import ProductIcon from '@/assets/product.svg?react'
import SearchIcon from '@/assets/search.svg?react'
import TrashIcon from '@/assets/trash.svg?react'
import DeleteConfirmation from '@/components/DeleteConfirmation'
import Input from '@/components/Input'
import TableScrollFooter from '@/components/TableScrollFooter'
import VirtualTableBody from '@/components/VirtualTableBody'
import { tableScrollConfig } from '@/tableScrollConfig'
import { useInfiniteTable } from '@/useInfiniteTable'
import { useVirtualWindowList } from '@/useVirtualWindowList'
import ProductDialog from '@/components/ProductDialog'
import type { ProductAction } from '@/components/ProductDialog'
import ProductFilters from '@/components/ProductFilters'
import ProductTableSkeleton from './ProductTableSkeleton'
import RatingStars from '@/components/RatingStars'
import { useFormatters } from '@/i18n/formatters'
import { fetchProductPage } from './productCatalog'
import type { ProductChanges, ProductIndexCache } from './productCatalog'
import { defaultProductFilters } from './productFilters'
import type { ProductFilterValues } from './productFilters'
import type { DeleteProductResponse, Product, ProductInput, ProductRecord } from '@/type/product'

const storageKey = 'dummyjson-product-changes'

function readChanges(): ProductChanges {
  try {
    const saved = localStorage.getItem(storageKey)
    if (saved) return JSON.parse(saved) as ProductChanges
  } catch {
    // An unavailable or invalid saved list falls back to the API data.
  }
  return { added: [], updated: {}, removed: [] }
}

function markModified(product: ProductRecord): ProductRecord {
  const now = new Date().toISOString()
  return { ...product, meta: { createdAt: now, ...product.meta, updatedAt: now } }
}

export default function Products() {
  const { t } = useTranslation(['products', 'common'])
  const { formatPrice, formatNumber } = useFormatters()
  const layoutRef = useRef<HTMLElement>(null)
  const index = useRef<ProductIndexCache['current']>(null)
  const [apiCategories, setApiCategories] = useState<string[]>([])
  const [categoryError, setCategoryError] = useState('')
  const [categoryAttempt, setCategoryAttempt] = useState(0)
  const [changes, setChanges] = useState(readChanges)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(defaultProductFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [action, setAction] = useState<ProductAction | null>(null)
  const [status, setStatus] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    api.get<string[]>('/products/category-list', { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setApiCategories(data) })
      .catch(() => { if (!controller.signal.aborted) setCategoryError('errors.categories') })
    return () => controller.abort()
  }, [categoryAttempt])

  const query = search.trim()
  const fetchBatch = useCallback(async (skip: number, limit: number, signal: AbortSignal) => {
    const { products, total } = await fetchProductPage({ skip, limit, search: query, filters, changes, index, signal })
    return { rows: products, total }
  }, [changes, filters, query])
  const scroll = useInfiniteTable(fetchBatch, tableScrollConfig.products, {
    searching: !!query,
    paused: action !== null,
  })
  const { rows: visibleProducts, loading, error } = scroll
  const { listRef, virtualizer, scrollToStartIfPastList } =
    useVirtualWindowList<HTMLTableSectionElement, HTMLTableRowElement>(visibleProducts, 112, layoutRef)
  const initialLoading = loading && visibleProducts.length === 0

  const categories = [...new Set([
    filters.category,
    ...apiCategories,
    ...changes.added.map((product) => product.category),
    ...Object.values(changes.updated).map((product) => product.category),
  ])].filter(Boolean).sort()

  function retryCategories() {
    setCategoryError('')
    setCategoryAttempt(current => current + 1)
  }

  function changeFilters(next: ProductFilterValues) {
    setFilters({ ...next })
    scrollToStartIfPastList()
    scroll.reset()
  }

  function changeSearch(next: string) {
    setSearch(next)
    if (next.trim() !== query) {
      scrollToStartIfPastList()
      scroll.reset()
    }
  }

  function persist(next: ProductChanges) {
    localStorage.setItem(storageKey, JSON.stringify(next))
    setChanges(next)
    scroll.reset()
  }

  async function saveProduct(input: ProductInput) {
    if (action?.kind === 'add') {
      const { data } = await api.post<ProductRecord>('/products/add', input)
      // DummyJSON returns the same mock ID for repeated creations.
      const id = Math.min(0, ...changes.added.map((product) => product.id)) - 1
      persist({ ...changes, added: [markModified({ ...input, ...data, id }), ...changes.added] })
      setSearch('')
      setFilters(defaultProductFilters)
      setStatus('status.added')
    } else if (action?.kind === 'edit') {
      const original = action.product
      if (original.id < 0) {
        const added = changes.added.map((product) => product.id === original.id ? markModified({ ...product, ...input }) : product)
        persist({ ...changes, added })
      } else {
        const { data } = await api.patch<Partial<Product>>('/products/' + original.id, input)
        const updated = { ...changes.updated, [original.id]: markModified({ ...original, ...input, ...data, id: original.id, meta: original.meta }) }
        persist({ ...changes, updated })
      }
      setStatus('status.updated')
    }
  }

  async function deleteProduct() {
    if (action?.kind !== 'delete') return
    const { id } = action.product
    if (id < 0) {
      persist({ ...changes, added: changes.added.filter((product) => product.id !== id) })
    } else {
      await api.delete<DeleteProductResponse>('/products/' + id)
      persist({ ...changes, removed: [...changes.removed, id] })
    }
    setStatus('status.deleted')
  }

  return (
    <section ref={layoutRef} className="table-panel">
      <h1 className="page-heading">{t('list.heading')}</h1>
      <div className="sticky top-0 z-10 -mx-4 mt-1 bg-accent px-4 py-2 sm:-mx-7 sm:px-7">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <label className="relative block min-w-0 flex-1 sm:w-64 lg:w-72">
              <span className="sr-only">{t('list.searchLabel')}</span>
              <Input type="search" className="search-field" placeholder={t('list.searchPlaceholder')} value={search} onChange={(event) => changeSearch(event.target.value)} />
              <SearchIcon aria-hidden="true" focusable="false" className="search-icon" />
            </label>
            <button
              type="button"
              className="button button-outline shrink-0 max-md:size-9 max-md:p-0"
              aria-label={t('filters.heading')}
              aria-expanded={filtersOpen}
              aria-controls="product-filters"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <FilterIcon aria-hidden="true" focusable="false" className="icon-small md:hidden" />
              <span className="max-md:hidden">{t('filters.heading')}</span>
            </button>
          </div>
          <button type="button" className="button button-primary shrink-0 max-md:size-9 max-md:p-0" aria-label={t('actions.add')} onClick={() => setAction({ kind: 'add' })}>
            <PlusIcon aria-hidden="true" focusable="false" className="icon-small" />
            <span className="max-md:hidden">{t('actions.add')}</span>
          </button>
        </div>
        <div id="product-filters" hidden={!filtersOpen} className="mt-3 max-h-[55dvh] overflow-y-auto">
          {categoryError && (
            <div className="mb-3 flex flex-wrap items-center gap-3 text-body-sm">
              <span role="alert">{t(categoryError)}</span>
              <button type="button" className="button button-outline" onClick={retryCategories}>{t('common:actions.retry')}</button>
            </div>
          )}
          <ProductFilters categories={categories} filters={filters} onChange={changeFilters} onReset={() => { setSearch(''); changeFilters(defaultProductFilters) }} />
        </div>
      </div>
      <p role="status" className="sr-only">{status && t(status)}</p>
      {initialLoading && <p role="status" className="sr-only">{t('list.loading')}</p>}
      <div className="table-scroll">
        <table aria-busy={loading} className="responsive-table virtual-table">
          <thead className="table-header">
            <tr>
              <th scope="col" className="table-heading px-2 lg:w-[30%]">{t('fields.product')}</th>
              <th scope="col" className="table-secondary table-heading lg:w-[18%]">{t('fields.category')}</th>
              <th scope="col" className="table-secondary table-heading lg:w-[17%]">{t('fields.brand')}</th>
              <th scope="col" className="table-secondary table-heading lg:w-[11%]">{t('fields.price')}</th>
              <th scope="col" className="table-secondary table-heading lg:w-[9%]">{t('fields.stock')}</th>
              <th scope="col" className="table-heading text-end max-lg:w-20 max-md:w-10">{t('list.actions')}</th>
            </tr>
          </thead>
          <VirtualTableBody
            rows={visibleProducts}
            bodyRef={listRef}
            virtualizer={virtualizer}
            skeleton={initialLoading ? <ProductTableSkeleton rowCount={tableScrollConfig.skeletonRows} /> : undefined}
            renderCells={product => (
              <>
                <th scope="row" className="px-2 py-4 font-medium">
                  <button onClick={() => setAction({ kind: 'view', product })} className="table-row-link">
                    {product.thumbnail
                      ? <img className="size-11 shrink-0 rounded-full bg-[#f0f0f0] object-contain" src={product.thumbnail} alt="" loading="lazy" />
                      : <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-muted text-brand-muted max-sm:hidden"><ProductIcon aria-hidden="true" focusable="false" className="icon-small" /></span>}
                    <span className="min-w-0 space-y-1 wrap-anywhere">
                      <span className="block md:text-h4">{product.title}</span>
                      {product.rating != null && (
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="hidden sm:inline-flex"><RatingStars rating={product.rating} /></span>
                          <span className="sm:hidden" aria-label={t('common:labels.rating', { rating: formatNumber(product.rating), max: formatNumber(5) })}>{formatNumber(product.rating)}/5</span>
                          <span className="muted-caption">{t('reviews.count', { count: product.reviews?.length ?? 0, total: formatNumber(product.reviews?.length ?? 0) })}</span>
                        </span>
                      )}
                    </span>
                  </button>
                  <dl className="table-mobile-details">
                    <div className="min-w-0">
                      <dt className="text-text-muted">{t('fields.category')}</dt>
                      <dd className="capitalize wrap-anywhere">{product.category.replaceAll('-', ' ')}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-text-muted">{t('fields.brand')}</dt>
                      <dd className="wrap-anywhere">{product.brand || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">{t('fields.price')}</dt>
                      <dd>{formatPrice(product.price)}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">{t('fields.stock')}</dt>
                      <dd>{formatNumber(product.stock)}</dd>
                    </div>
                  </dl>
                </th>
                <td className="table-secondary capitalize wrap-anywhere">{product.category.replaceAll('-', ' ')}</td>
                <td className="table-secondary wrap-anywhere">{product.brand || '—'}</td>
                <td className="table-secondary whitespace-nowrap">{formatPrice(product.price)}</td>
                <td className="table-secondary">{formatNumber(product.stock)}</td>
                <td className="product-table-actions">
                  <div className="table-action-buttons">
                    <button className="button table-action-filled table-action-compact" onClick={() => setAction({ kind: 'edit', product })} aria-label={t('actions.editLabel', { title: product.title })}><EditIcon aria-hidden="true" focusable="false" className="icon-small" /><span className="max-lg:hidden">{t('common:actions.edit')}</span></button>
                    <button className="button button-outline table-action-compact" onClick={() => setAction({ kind: 'delete', product })} aria-label={t('actions.deleteLabel', { title: product.title })}><TrashIcon aria-hidden="true" focusable="false" className="icon-small" /><span className="max-lg:hidden">{t('common:actions.delete')}</span></button>
                  </div>
                </td>
              </>
            )}
          />
        </table>
        {!loading && !error && visibleProducts.length === 0 && <p className="table-empty">{t('list.empty')}</p>}
      </div>
      <TableScrollFooter {...scroll} hasRows={visibleProducts.length > 0} error={error ? t('errors.load') : ''} loadingMore={t('list.loadingMore')} loadMoreLabel={t('list.loadMore')} />
      {action?.kind === 'delete' ? (
        <DeleteConfirmation
          title={t('actions.delete')}
          message={<Trans ns="products" i18nKey="actions.deleteConfirm" values={{ title: action.product.title }} />}
          onClose={() => setAction(null)}
          onConfirm={deleteProduct}
        />
      ) : action && <ProductDialog action={action} onClose={() => setAction(null)} onSave={saveProduct} />}
    </section>
  )
}
