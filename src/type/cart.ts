export interface CartProductInput {
  id: number
  quantity: number
}

export interface CartProduct extends CartProductInput {
  title: string
  price: number
  total: number
  discountPercentage: number
  discountedPrice: number
  thumbnail: string
}

export interface Cart {
  id: number
  products: CartProduct[]
  total: number
  discountedTotal: number
  userId: number
  totalProducts: number
  totalQuantity: number
}

export interface CartsResponse {
  carts: Cart[]
  total: number
  skip: number
  limit: number
}
