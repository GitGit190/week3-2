import type { Cart } from '@/type/cart'

const cartStorageKey = (id: number) => 'dummyjson-cart-' + id

export function readSavedCart(cart: Cart): Cart {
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

export function saveCart(cart: Cart) {
  localStorage.setItem(cartStorageKey(cart.id), JSON.stringify(cart))
}
