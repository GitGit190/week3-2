import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { Cart } from '@/type/cart'

const cartsSlice = createSlice({
  name: 'carts',
  initialState: { updated: {} as Record<number, Cart> },
  reducers: {
    cartUpdated(state, { payload }: PayloadAction<Cart>) {
      state.updated[payload.id] = payload
    },
  },
})

export const { cartUpdated } = cartsSlice.actions
export default cartsSlice.reducer
