import type { FormEvent } from 'react'
import { formatPrice } from '../formatPrice'
import type { Cart, CartProductInput } from '../type/cart'
import type { Product } from '../type/product'

export type CartOption = Pick<Product, 'id' | 'title'>

interface Props {
  cart: Cart
  options: CartOption[]
  busy: boolean
  onChange: (cart: Cart, items: CartProductInput[]) => Promise<boolean>
}

export default function UserCart({ cart, options, busy, onChange }: Props) {
  const items = cart.products.map(({ id, quantity }) => ({ id, quantity }))

  async function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const id = Number(data.get('product'))
    const quantity = Number(data.get('quantity'))
    if (!options.some((product) => product.id === id) || !Number.isSafeInteger(quantity) || quantity < 1) return
    const existing = items.find((item) => item.id === id)
    const next = existing
      ? items.map((item) => item.id === id ? { id, quantity: item.quantity + quantity } : item)
      : [...items, { id, quantity }]
    if (await onChange(cart, next)) form.reset()
  }

  function changeQuantity(event: FormEvent<HTMLFormElement>, id: number) {
    event.preventDefault()
    const quantity = Number(new FormData(event.currentTarget).get('quantity'))
    if (!Number.isSafeInteger(quantity) || quantity < 1) return
    void onChange(cart, items.map((item) => item.id === id ? { id, quantity } : item))
  }

  return (
    <article className="bordered-card">
      <header className="flex flex-wrap items-baseline justify-between gap-2 border-b border-divider pb-3">
        <h4 className="text-h4 font-semibold">Cart #{cart.id}</h4>
        <p className="text-body-sm"><span className="text-text-muted">{cart.totalQuantity} items · </span><strong>{formatPrice(cart.discountedTotal)}</strong></p>
      </header>
      {cart.products.length ? (
        <ul className="divided-rows">
          {cart.products.map((product) => (
            <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex min-w-0 items-center gap-3">
                {product.thumbnail && <img src={product.thumbnail} alt="" loading="lazy" className="size-10 shrink-0 rounded-md bg-surface-soft object-contain" />}
                <div className="min-w-0">
                  <p className="break-words text-body-sm font-medium">{product.title}</p>
                  <p className="muted-caption">{formatPrice(product.price)} each · {formatPrice(product.discountedPrice)} line total</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <form key={product.quantity} className="flex items-center gap-2" onSubmit={(event) => changeQuantity(event, product.id)}>
                  <input name="quantity" className="field w-18" type="number" min="1" step="1" required defaultValue={product.quantity} disabled={busy} aria-label={'Quantity for ' + product.title} />
                  <button className="button button-outline" disabled={busy} aria-label={'Update quantity for ' + product.title}>Update</button>
                </form>
                <button type="button" className="button button-outline" disabled={busy} aria-label={'Remove ' + product.title} onClick={() => void onChange(cart, items.filter((item) => item.id !== product.id))}>Remove</button>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="py-3 text-body-sm text-text-muted">This cart is empty.</p>}
      {!!options.length && (
        <form onSubmit={addProduct} className="mt-3 flex flex-wrap items-end gap-2 border-t border-divider pt-3">
          <label className="grid min-w-0 flex-1 gap-1 text-body-sm">
            <span>Product</span>
            <select name="product" className="field" defaultValue="" required disabled={busy} aria-label={`Product for cart #${cart.id}`}>
              <option value="" disabled>Choose a product</option>
              {options.map((option) => <option key={option.id} value={option.id}>{option.title}</option>)}
            </select>
          </label>
          <label className="grid w-20 gap-1 text-body-sm">
            <span>Quantity</span>
            <input name="quantity" type="number" min="1" step="1" required defaultValue={1} className="field" disabled={busy} />
          </label>
          <button className="button button-primary min-h-10" disabled={busy}>Add to cart</button>
        </form>
      )}
    </article>
  )
}
