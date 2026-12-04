import "./product.css"
import { useEffect, useRef, useState } from 'react'
import api, { apiError } from '../../axios/axios'
import EditIcon from '../../assets/edit.svg?react'
import PlusIcon from '../../assets/plus.svg?react'
import ProductIcon from '../../assets/product.svg?react'
import SearchIcon from '../../assets/search.svg?react'
import TrashIcon from '../../assets/trash.svg?react'
import DeleteConfirmation from '../../components/DeleteConfirmation'
import TablePagination from '../../components/TablePagination'
import ProductDialog from '../../components/ProductDialog'
import type { ProductAction } from '../../components/ProductDialog'
import ProductFilters from '../../components/ProductFilters'
import ProductTableSkeleton from './ProductTableSkeleton'
import RatingStars from '../../components/RatingStars'
import { formatPrice } from '../../formatPrice'
import { fetchProductPage } from '../../productCatalog'
import type { ProductChanges, ProductIndexCache } from '../../productCatalog'
import { defaultProductFilters } from '../../productFilters'
import type { ProductFilterValues } from '../../productFilters'
import type { DeleteProductResponse, Product, ProductInput, ProductRecord } from '../../type/product'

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
  const index = useRef<ProductIndexCache['current']>(null)
  const [apiCategories, setApiCategories] = useState<string[]>([])
  const [categoryError, setCategoryError] = useState('')
  const [pageProducts, setPageProducts] = useState<ProductRecord[]>([])
  const [total, setTotal] = useState(0)
  const [changes, setChanges] = useState(readChanges)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState(defaultProductFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [action, setAction] = useState<ProductAction | null>(null)
  const [status, setStatus] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    api.get<string[]>('/products/category-list', { signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setApiCategories(data) })
      .catch(() => { if (!controller.signal.aborted) setCategoryError('Could not load categories.') })
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const timer = window.setTimeout(async () => {
      try {
        const result = await fetchProductPage({ page, search, filters, changes, index, signal })
        if (signal.aborted) return
        const lastPage = filters.pageSize ? Math.max(1, Math.ceil(result.total / filters.pageSize)) : 1
        setTotal(result.total)
        if (page > lastPage) {
          setPage(lastPage)
          return
        }
        setPageProducts(result.products)
        setLoading(false)
      } catch (error) {
        if (signal.aborted) return
        setError(apiError(error, 'Could not load products. Please try again.'))
        setLoading(false)
      }
    }, search.trim() && page === 1 ? 200 : 0)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [attempt, changes, filters, page, search])

  const categories = [...new Set([
    filters.category,
    ...apiCategories,
    ...changes.added.map((product) => product.category),
    ...Object.values(changes.updated).map((product) => product.category),
  ])].filter(Boolean).sort()
  const pageCount = filters.pageSize ? Math.max(1, Math.ceil(total / filters.pageSize)) : 1
  const offset = filters.pageSize ? (page - 1) * filters.pageSize : 0
  const visibleProducts = loading || error ? [] : pageProducts

  function startLoading() {
    setLoading(true)
    setError('')
  }

  function retry() {
    startLoading()
    setCategoryError('')
    index.current = null
    setAttempt(attempt + 1)
  }

  function changeFilters(next: ProductFilterValues) {
    startLoading()
    setFilters({ ...next })
    setPage(1)
  }

  function changeSearch(next: string) {
    startLoading()
    setSearch(next)
    setPage(1)
  }

  function changePage(next: number) {
    startLoading()
    setPage(next)
  }

  function persist(next: ProductChanges) {
    localStorage.setItem(storageKey, JSON.stringify(next))
    startLoading()
    setChanges(next)
  }

  async function saveProduct(input: ProductInput) {
    if (action?.kind === 'add') {
      const { data } = await api.post<ProductRecord>('/products/add', input)
      // DummyJSON returns the same mock ID for repeated creations.
      const id = Math.min(0, ...changes.added.map((product) => product.id)) - 1
      persist({ ...changes, added: [markModified({ ...input, ...data, id }), ...changes.added] })
      setSearch('')
      changeFilters(defaultProductFilters)
      setStatus('Product added.')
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
      setStatus('Product updated.')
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
    setStatus('Product deleted.')
  }

  const pagination = {
    page,
    pageCount: pageCount,
    offset,
    visibleCount: visibleProducts.length,
    total,
    disabled: loading || !!error,
    onPageChange: changePage,
  }

  return (
    <section className="table-panel">
      <div className="table-toolbar">
        <h1 className="page-heading">Product list</h1>
        <button className="button button-primary" onClick={() => setAction({ kind: 'add' })}><PlusIcon aria-hidden="true" focusable="false" className="icon-small" /> Add <span className="max-md:hidden">product</span></button>
      </div>
      <div className="table-toolbar mt-3">
        <div className="flex w-full min-w-0 items-center gap-2 sm:w-auto">
          <label className="relative block min-w-0 flex-1 sm:w-64 lg:w-72">
            <span className="sr-only">Search products</span>
            <input type="search" className="field search-field" placeholder="Search anything here…" value={search} onChange={(event) => changeSearch(event.target.value)} />
            <SearchIcon aria-hidden="true" focusable="false" className="search-icon" />
          </label>
          <button type="button" className="button button-outline" aria-expanded={filtersOpen} aria-controls="product-filters" onClick={() => setFiltersOpen(!filtersOpen)}>Filters</button>
        </div>
        <TablePagination label="Product pages" {...pagination} />
      </div>
      <div id="product-filters" hidden={!filtersOpen} className="mt-3">
        {categoryError && (
          <div className="mb-3 flex flex-wrap items-center gap-3 text-body-sm">
            <span role="alert">{categoryError}</span>
            <button type="button" className="button button-outline" onClick={retry}>Retry</button>
          </div>
        )}
        <ProductFilters categories={categories} filters={filters} onChange={changeFilters} onReset={() => { setSearch(''); changeFilters(defaultProductFilters) }} />
      </div>
      <p role="status" className="sr-only">{status}</p>
      {error && (
        <div className="table-error">
          <p role="alert">{error}</p>
          <button className="button button-outline" onClick={retry}>Retry</button>
        </div>
      )}
      {loading && <p role="status" className="sr-only">Loading products…</p>}
      <div className="table-scroll">
        <table aria-busy={loading} className="responsive-table">
          <thead className="table-header">
            <tr>
              <th scope="col" className="table-heading px-2 lg:w-[30%]">Product</th>
              <th scope="col" className="table-secondary table-heading">Category</th>
              <th scope="col" className="table-secondary table-heading">Brand</th>
              <th scope="col" className="table-secondary table-heading">Price</th>
              <th scope="col" className="table-secondary table-heading whitespace-nowrap">In Stock</th>
              <th scope="col" className="table-heading text-right max-lg:w-20 max-md:w-10">Actions</th>
            </tr>
          </thead>
          <tbody className={`divided-rows ${loading ? 'skeleton-pulse' : ''}`}>
            {loading && <ProductTableSkeleton rowCount={filters.pageSize || defaultProductFilters.pageSize} />}
            {visibleProducts.map((product) => (
              <tr key={product.id} className="hover:bg-surface-hover">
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
                          <span className="sm:hidden" aria-label={`${product.rating} out of 5 stars`}>{product.rating}/5</span>
                          <span className="muted-caption">{product.reviews?.length ?? 0} reviews</span>
                        </span>
                      )}
                    </span>
                  </button>
                  <dl className="table-mobile-details">
                    <div className="min-w-0">
                      <dt className="text-text-muted">Category</dt>
                      <dd className="capitalize wrap-anywhere">{product.category.replaceAll('-', ' ')}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-text-muted">Brand</dt>
                      <dd className="wrap-anywhere">{product.brand || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Price</dt>
                      <dd>{formatPrice(product.price)}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">In Stock</dt>
                      <dd>{product.stock}</dd>
                    </div>
                  </dl>
                </th>
                <td className="table-secondary capitalize wrap-anywhere">{product.category.replaceAll('-', ' ')}</td>
                <td className="table-secondary wrap-anywhere">{product.brand || '—'}</td>
                <td className="table-secondary whitespace-nowrap">{formatPrice(product.price)}</td>
                <td className="table-secondary">{product.stock}</td>
                <td className="product-table-actions">
                  <div className="table-action-buttons">
                    <button className="button table-action-filled table-action-compact" onClick={() => setAction({ kind: 'edit', product })} aria-label={'Edit ' + product.title}><EditIcon aria-hidden="true" focusable="false" className="icon-small" /><span className="max-lg:hidden">Edit</span></button>
                    <button className="button button-outline table-action-compact" onClick={() => setAction({ kind: 'delete', product })} aria-label={'Delete ' + product.title}><TrashIcon aria-hidden="true" focusable="false" className="icon-small" /><span className="max-lg:hidden">Delete</span></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !error && visibleProducts.length === 0 && <p className="table-empty">No products found.</p>}
      </div>
      <div className="table-pagination-footer">
        <TablePagination label="Product pages below the table" {...pagination} />
      </div>
      {action?.kind === 'delete' ? (
        <DeleteConfirmation
          title="Delete product"
          message={<>Delete <strong>{action.product.title}</strong> from the product list?</>}
          onClose={() => setAction(null)}
          onConfirm={deleteProduct}
        />
      ) : action && <ProductDialog action={action} onClose={() => setAction(null)} onSave={saveProduct} />}
    </section>
  )
}
