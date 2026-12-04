import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { apiError } from '../axios/axios'
import Modal from './Modal'
import ProductDetail from './ProductDetail'
import type { ProductInput, ProductRecord } from '../type/product'

export type ProductAction =
  | { kind: 'add' }
  | { kind: 'view' | 'edit'; product: ProductRecord }
  | { kind: 'delete'; product: ProductRecord }

const schema = z.object({
  title: z.string().trim().min(1, 'Enter a product name.'),
  category: z.string().trim().min(1, 'Enter a category.'),
  price: z.number('Enter a price.').min(0, 'Enter a non-negative price.'),
  stock: z.number('Enter a stock quantity.').int('Enter a whole number.').min(0, 'Enter a non-negative quantity.'),
  description: z.string().trim(),
})

interface Props {
  action: Exclude<ProductAction, { kind: 'delete' }>
  onClose: () => void
  onSave: (input: ProductInput) => Promise<void>
}

export default function ProductDialog({ action, onClose, onSave }: Props) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const product = action.kind === 'add' ? undefined : action.product
  const headings = { add: 'Add product', edit: 'Edit product', view: 'Product details' }
  const { register, handleSubmit, setError: setFieldError, formState: { errors } } = useForm<ProductInput>({
    defaultValues: {
      title: product?.title ?? '', category: product?.category ?? '', description: product?.description ?? '',
      price: product?.price, stock: product?.stock,
    },
  })

  async function perform(operation: () => Promise<void>) {
    setError('')
    setBusy(true)
    try {
      await operation()
      onClose()
    } catch (error) {
      setError(apiError(error, 'Could not update the product. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  function save(input: ProductInput) {
    const result = schema.safeParse(input)
    if (!result.success) {
      for (const issue of result.error.issues) {
        setFieldError(issue.path[0] as keyof ProductInput, { message: issue.message })
      }
      return
    }
    return perform(() => onSave(result.data))
  }

  return (
    <Modal title={headings[action.kind]} onClose={onClose} busy={busy} wide={action.kind === 'view'}>
      {action.kind === 'view' && <ProductDetail product={action.product} />}

      {(action.kind === 'add' || action.kind === 'edit') && (
        <form noValidate onSubmit={handleSubmit(save)} className="space-y-4">
          <fieldset disabled={busy} className="grid grid-cols-2 gap-4">
            <label className="col-span-2 product-form-field">
              <span>Product name</span>
              <input className="field" aria-invalid={!!errors.title} {...register('title')} />
              {errors.title && <span role="alert" className="form-field-error">{errors.title.message}</span>}
            </label>
            <label className="col-span-2 product-form-field">
              <span>Category</span>
              <input className="field" aria-invalid={!!errors.category} {...register('category')} />
              {errors.category && <span role="alert" className="form-field-error">{errors.category.message}</span>}
            </label>
            <label className="product-form-field">
              <span>Price (USD)</span>
              <input className="field" type="number" step="0.01" min="0" aria-invalid={!!errors.price} {...register('price', { valueAsNumber: true })} />
              {errors.price && <span role="alert" className="form-field-error">{errors.price.message}</span>}
            </label>
            <label className="product-form-field">
              <span>In stock</span>
              <input className="field" type="number" step="1" min="0" aria-invalid={!!errors.stock} {...register('stock', { valueAsNumber: true })} />
              {errors.stock && <span role="alert" className="form-field-error">{errors.stock.message}</span>}
            </label>
            <label className="col-span-2 product-form-field">
              <span>Description</span>
              <textarea className="field resize-y" rows={3} {...register('description')} />
            </label>
          </fieldset>
          {error && <p role="alert" className="form-error">{error}</p>}
          <div className="form-actions">
            <button type="button" className="button button-outline" disabled={busy} onClick={onClose}>Cancel</button>
            <button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save product'}</button>
          </div>
        </form>
      )}
    </Modal>
  )
}
