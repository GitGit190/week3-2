import { useTranslation } from 'react-i18next'
import { useId, useState } from 'react'
import type { ComponentProps, FormEvent } from 'react'
import { useFormatters } from '@/i18n/formatters'
import type { Cart, CartProductInput } from '@/type/cart'
import type { Product } from '@/type/product'
import Input from './Input'
import SelectField from './SelectField'

export type CartOption = Pick<Product, 'id' | 'title'>

interface Props {
  cart: Cart
  options: CartOption[]
  busy: boolean
  onChange: (cart: Cart, items: CartProductInput[]) => Promise<boolean>
}

function isValidQuantity(quantity: number) {
  return Number.isSafeInteger(quantity) && quantity >= 1
}

type QuantityInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'inputMode' | 'onChange'> & {
  value: string
  onValueChange: (value: string) => void
}

function QuantityInput({ onValueChange, ...props }: QuantityInputProps) {
  return (
    <Input
      {...props}
      type="text"
      inputMode="numeric"
      pattern="[0-9]+"
      onChange={event => onValueChange(event.currentTarget.value.replace(/[^0-9]/g, ''))}
    />
  )
}

function CartLineQuantity({ quantity, title, busy, onSave }: {
  quantity: number
  title: string
  busy: boolean
  onSave: (next: number) => Promise<boolean>
}) {
  const { t } = useTranslation('users')
  const [draft, setDraft] = useState(String(quantity))

  async function saveOnBlur() {
    const next = Number(draft)
    if (busy || !isValidQuantity(next) || next === quantity) {
      setDraft(String(quantity))
      return
    }
    if (!(await onSave(next))) setDraft(String(quantity))
  }

  return (
    <QuantityInput
      className="w-18"
      value={draft}
      onValueChange={setDraft}
      onBlur={saveOnBlur}
      disabled={busy}
      aria-label={t('cart.quantityLabel', { title })}
    />
  )
}

export default function UserCart({ cart, options, busy, onChange }: Props) {
  const { t } = useTranslation('users')
  const { formatNumber, formatPrice } = useFormatters()
  const productSelectId = useId()
  const [selectedProduct, setSelectedProduct] = useState('')
  const [addQuantity, setAddQuantity] = useState('1')
  const items = cart.products.map(({ id, quantity }) => ({ id, quantity }))

  async function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const id = Number(selectedProduct)
    const quantity = Number(addQuantity)
    if (busy || !options.some(product => product.id === id) || !isValidQuantity(quantity)) return
    const existing = items.find((item) => item.id === id)
    const nextQuantity = (existing?.quantity ?? 0) + quantity
    if (!isValidQuantity(nextQuantity)) return
    const next = existing
      ? items.map((item) => item.id === id ? { id, quantity: nextQuantity } : item)
      : [...items, { id, quantity }]
    if (await onChange(cart, next)) {
      setSelectedProduct('')
      setAddQuantity('1')
    }
  }

  return (
    <article className="bordered-card">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-divider pb-3">
        <h4 className="text-h4 font-semibold">{t('cart.heading', { id: cart.id })}</h4>
        <p className="text-body-sm"><span className="text-text-muted">{t('cart.itemCount', { count: cart.totalQuantity, total: formatNumber(cart.totalQuantity) })} · </span><strong>{formatPrice(cart.discountedTotal)}</strong></p>
      </header>
      {cart.products.length ? (
        <ul className="divided-rows">
          {cart.products.map((product) => (
            <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                {product.thumbnail && <img src={product.thumbnail} alt="" loading="lazy" className="size-10 shrink-0 rounded-md bg-surface-soft object-contain" />}
                <div className="min-w-0">
                  <p className="break-words text-body-sm font-medium">{product.title}</p>
                  <p className="muted-caption">{t('cart.linePrice', { price: formatPrice(product.price), total: formatPrice(product.discountedPrice) })}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CartLineQuantity
                  key={product.quantity}
                  quantity={product.quantity}
                  title={product.title}
                  busy={busy}
                  onSave={quantity => onChange(cart, items.map(item => item.id === product.id ? { id: item.id, quantity } : item))}
                />
                <button type="button" className="button button-outline" disabled={busy} aria-label={t('cart.removeLabel', { title: product.title })} onClick={() => void onChange(cart, items.filter((item) => item.id !== product.id))}>{t('cart.remove')}</button>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="py-3 text-body-sm text-text-muted">{t('cart.empty')}</p>}
      {!!options.length && (
        <form onSubmit={addProduct} className="mt-3 flex flex-wrap items-end gap-2 border-t border-divider pt-3">
          <label htmlFor={productSelectId} className="grid min-w-0 flex-1 gap-1 text-body-sm">
            <span>{t('cart.product')}</span>
            <SelectField
              id={productSelectId}
              name="product"
              value={selectedProduct}
              options={options.map(option => ({ value: String(option.id), label: option.title }))}
              onValueChange={setSelectedProduct}
              placeholder={t('cart.chooseProduct')}
              required
              disabled={busy}
              aria-label={t('cart.productLabel', { id: cart.id })}
            />
          </label>
          <label className="grid w-20 gap-1 text-body-sm">
            <span>{t('cart.quantity')}</span>
            <QuantityInput name="quantity" value={addQuantity} onValueChange={setAddQuantity} required disabled={busy} />
          </label>
          <button className="button button-primary min-h-10" disabled={busy || !selectedProduct || !isValidQuantity(Number(addQuantity))}>{t('cart.add')}</button>
        </form>
      )}
    </article>
  )
}
