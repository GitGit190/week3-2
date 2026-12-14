import { useTranslation } from 'react-i18next'
import { useRef, useState } from 'react'
import { useGetUserCartsQuery, useUpdateCartMutation } from '@/services/cartsApi'
import { useGetProductOptionsQuery } from '@/services/productsApi'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { cartUpdated } from '@/store/slices/cartsSlice'
import { saveCart } from '@/store/cartStorage'
import type { Cart, CartProductInput } from '@/type/cart'
import UserCart from './UserCart'

interface Props {
  userId: number
  onBusyChange: (busy: boolean) => void
}

export default function UserCarts({ userId, onBusyChange }: Props) {
  const { t } = useTranslation('users')
  const updating = useRef(false)
  const dispatch = useAppDispatch()
  const updated = useAppSelector(state => state.carts.updated)
  const { currentData, isError: cartError, refetch: retryCarts } = useGetUserCartsQuery(userId, { skip: userId < 0 })
  const carts = currentData?.map(cart => updated[cart.id]?.userId === userId ? updated[cart.id] : cart)
  const hasCarts = Boolean(carts?.length)
  const { currentData: options, isError: optionsError, refetch: retryOptions } =
    useGetProductOptionsQuery(undefined, { skip: !hasCarts })
  const [updateCart, { isLoading: busy }] = useUpdateCartMutation()
  const [updateError, setUpdateError] = useState(false)
  const [updatedCartId, setUpdatedCartId] = useState<number>()

  async function update(cart: Cart, products: CartProductInput[]) {
    if (updating.current) return false
    updating.current = true
    setUpdateError(false)
    setUpdatedCartId(undefined)
    onBusyChange(true)
    try {
      const data = await updateCart({ id: cart.id, products }).unwrap()
      saveCart(data)
      dispatch(cartUpdated(data))
      setUpdatedCartId(cart.id)
      return true
    } catch {
      setUpdateError(true)
      return false
    } finally {
      updating.current = false
      onBusyChange(false)
    }
  }

  return (
    <section aria-label={t('cart.label')} className="space-y-3">
      <h3 className="detail-heading">{t('cart.title')}</h3>
      {userId > 0 && !carts && !cartError && <p role="status" className="muted-body-text">{t('cart.loading')}</p>}
      {(userId < 0 || carts?.length === 0) && <p className="muted-body-text">{t('cart.noCarts')}</p>}
      {cartError && (
        <div className="feedback-row">
          <p role="alert">{t('errors.cartError')}</p>
          <button type="button" className="button button-outline" onClick={() => void retryCarts()}>{t('cart.retryCarts')}</button>
        </div>
      )}
      {optionsError && (
        <div className="feedback-row">
          <p role="alert">{t('errors.optionsError')}</p>
          <button type="button" className="button button-outline" onClick={() => void retryOptions()}>{t('cart.retryProducts')}</button>
        </div>
      )}
      {hasCarts && !options && !optionsError && <p role="status" className="muted-body-text">{t('cart.loadingOptions')}</p>}
      {updateError && <p role="alert" className="form-error">{t('errors.updateError')}</p>}
      <p role="status" className={updatedCartId != null || busy ? 'muted-body-text' : 'sr-only'}>{busy ? t('cart.updating') : updatedCartId != null && t('cart.updated', { id: updatedCartId })}</p>
      {carts?.map((cart) => <UserCart key={cart.id} cart={cart} options={options ?? []} busy={busy} onChange={update} />)}
    </section>
  )
}
