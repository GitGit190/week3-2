import { baseApi } from './baseApi'
import { readSavedCart } from '@/store/cartStorage'
import type { Cart, CartProductInput, CartsResponse } from '@/type/cart'

export const cartsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getUserCarts: builder.query<Cart[], number>({
      query: userId => ({ url: '/users/' + userId + '/carts' }),
      transformResponse: (response: CartsResponse) => response.carts.map(readSavedCart),
    }),
    updateCart: builder.mutation<Cart, { id: number; products: CartProductInput[] }>({
      query: ({ id, products }) => ({
        url: '/carts/' + id,
        method: 'PUT',
        data: { merge: false, products },
      }),
    }),
  }),
})

export const { useGetUserCartsQuery, useUpdateCartMutation } = cartsApi
