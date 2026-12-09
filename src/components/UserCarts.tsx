import { useEffect, useRef, useState } from 'react'
import api, { apiError } from '@/axios/axios'
import type { Cart, CartProductInput, CartsResponse } from '@/type/cart'
import type { ProductsResponse } from '@/type/product'
import UserCart from './UserCart'
import type { CartOption } from './UserCart'

const cartStorageKey = (id: number) => 'dummyjson-cart-' + id

function readSavedCart(cart: Cart): Cart {
  try {
    const saved = localStorage.getItem(cartStorageKey(cart.id))
    if (saved) {
      const value = JSON.parse(saved) as Cart
      if (value.id === cart.id && value.userId === cart.userId && Array.isArray(value.products)) return value
    }
  } catch {
    // The server snapshot is used when a local copy cannot be read.
  }
  return cart
}

interface Props {
  userId: number
  onBusyChange: (busy: boolean) => void
}

export default function UserCarts({ userId, onBusyChange }: Props) {
  const updating = useRef(false)
  const [carts, setCarts] = useState<Cart[]>()
  const [options, setOptions] = useState<CartOption[]>()
  const [cartError, setCartError] = useState('')
  const [optionsError, setOptionsError] = useState('')
  const [updateError, setUpdateError] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [optionsAttempt, setOptionsAttempt] = useState(0)
  const hasCarts = Boolean(carts?.length)

  useEffect(() => {
    if (userId < 0) return
    const controller = new AbortController()
    api.get<CartsResponse>('/users/' + userId + '/carts', { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setCarts(data.carts.map(readSavedCart))
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setCartError(apiError(error, 'Could not load carts.'))
      })
    return () => controller.abort()
  }, [userId, attempt])

  useEffect(() => {
    if (!hasCarts) return
    const controller = new AbortController()
    api.get<ProductsResponse<CartOption>>('/products', { params: { limit: 0, select: 'id,title', sortBy: 'title' }, signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setOptions(data.products) })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setOptionsError(apiError(error, 'Could not load products for the cart.'))
      })
    return () => controller.abort()
  }, [hasCarts, optionsAttempt])

  async function update(cart: Cart, products: CartProductInput[]) {
    if (updating.current) return false
    updating.current = true
    setUpdateError('')
    setStatus('')
    setBusy(true)
    onBusyChange(true)
    try {
      const { data } = await api.put<Cart>('/carts/' + cart.id, { merge: false, products })
      localStorage.setItem(cartStorageKey(cart.id), JSON.stringify(data))
      setCarts((current) => current?.map((entry) => entry.id === cart.id ? data : entry))
      setStatus(`Cart #${cart.id} updated.`)
      return true
    } catch (error) {
      setUpdateError(apiError(error, 'Could not update this cart. Please try again.'))
      return false
    } finally {
      updating.current = false
      setBusy(false)
      onBusyChange(false)
    }
  }

  return (
    <section aria-label="User carts" className="space-y-3">
      <h3 className="detail-heading">Shopping carts</h3>
      {userId > 0 && !carts && !cartError && <p role="status" className="muted-body-text">Loading carts…</p>}
      {(userId < 0 || carts?.length === 0) && <p className="muted-body-text">This user has no carts.</p>}
      {cartError && (
        <div className="feedback-row">
          <p role="alert">{cartError}</p>
          <button type="button" className="button button-outline" onClick={() => { setCartError(''); setAttempt(attempt + 1) }}>Retry carts</button>
        </div>
      )}
      {optionsError && (
        <div className="feedback-row">
          <p role="alert">{optionsError}</p>
          <button type="button" className="button button-outline" onClick={() => { setOptionsError(''); setOptionsAttempt(optionsAttempt + 1) }}>Retry products</button>
        </div>
      )}
      {hasCarts && !options && !optionsError && <p role="status" className="muted-body-text">Loading product choices…</p>}
      {updateError && <p role="alert" className="form-error">{updateError}</p>}
      <p role="status" className={status || busy ? 'muted-body-text' : 'sr-only'}>{busy ? 'Updating cart…' : status}</p>
      {carts?.map((cart) => <UserCart key={cart.id} cart={cart} options={options ?? []} busy={busy} onChange={update} />)}
    </section>
  )
}
