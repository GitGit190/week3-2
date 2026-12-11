import { useTranslation } from 'react-i18next'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import Modal from './Modal'
import Input from './Input'
import ProductDetail from './ProductDetail'
import type { ProductInput, ProductRecord } from '@/type/product'

export type ProductAction =
  | { kind: 'add' }
  | { kind: 'view' | 'edit'; product: ProductRecord }
  | { kind: 'delete'; product: ProductRecord }

const schema = z.object({
  title: z.string().trim().min(1, 'validation.title'),
  category: z.string().trim().min(1, 'validation.category'),
  price: z.number('validation.price').min(0, 'validation.priceRange'),
  stock: z.number('validation.stock').int('common:validation.wholeNumber').min(0, 'validation.stockRange'),
  description: z.string().trim(),
})

interface Props {
  action: Exclude<ProductAction, { kind: 'delete' }>
  onClose: () => void
  onSave: (input: ProductInput) => Promise<void>
}

export default function ProductDialog({ action, onClose, onSave }: Props) {
  const { t } = useTranslation(['products', 'common'])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const product = action.kind === 'add' ? undefined : action.product
  const headings = { add: t('actions.add'), edit: t('actions.edit'), view: t('actions.view') }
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
    } catch {
      setError('errors.save')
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
              <span>{t('fields.title')}</span>
              <Input aria-invalid={!!errors.title} {...register('title')} />
              {errors.title && <span role="alert" className="form-field-error">{t(errors.title.message ?? '')}</span>}
            </label>
            <label className="col-span-2 product-form-field">
              <span>{t('fields.category')}</span>
              <Input aria-invalid={!!errors.category} {...register('category')} />
              {errors.category && <span role="alert" className="form-field-error">{t(errors.category.message ?? '')}</span>}
            </label>
            <label className="product-form-field">
              <span>{t('fields.priceUsd')}</span>
              <input className="field" type="number" step="0.01" min="0" aria-invalid={!!errors.price} {...register('price', { valueAsNumber: true })} />
              {errors.price && <span role="alert" className="form-field-error">{t(errors.price.message ?? '')}</span>}
            </label>
            <label className="product-form-field">
              <span>{t('fields.stockForm')}</span>
              <input className="field" type="number" step="1" min="0" aria-invalid={!!errors.stock} {...register('stock', { valueAsNumber: true })} />
              {errors.stock && <span role="alert" className="form-field-error">{t(errors.stock.message ?? '')}</span>}
            </label>
            <label className="col-span-2 product-form-field">
              <span>{t('fields.description')}</span>
              <textarea className="field resize-y" rows={3} {...register('description')} />
            </label>
          </fieldset>
          {error && <p role="alert" className="form-error">{t(error)}</p>}
          <div className="form-actions">
            <button type="button" className="button button-outline" disabled={busy} onClick={onClose}>{t('common:actions.cancel')}</button>
            <button className="button button-primary" disabled={busy}>{busy ? t('common:actions.saving') : t('actions.save')}</button>
          </div>
        </form>
      )}
    </Modal>
  )
}
