import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/store/store'
import { readProductChanges } from '@/store/productStorage'
import type { ProductRecord } from '@/type/product'

const productsSlice = createSlice({
  name: 'products',
  initialState: readProductChanges,
  reducers: {
    productAdded(state, { payload }: PayloadAction<ProductRecord>) {
      const id = Math.min(0, ...state.added.map(product => product.id)) - 1
      state.added.unshift({ ...payload, id })
    },
    productUpdated(state, { payload }: PayloadAction<ProductRecord>) {
      const { id } = payload
      if (id < 0) {
        const index = state.added.findIndex(product => product.id === id)
        if (index >= 0) state.added[index] = payload
      } else if (!state.removed.includes(id)) {
        state.updated[id] = payload
      }
    },
    productRemoved(state, { payload: id }: PayloadAction<number>) {
      if (id < 0) {
        state.added = state.added.filter(product => product.id !== id)
      } else if (!state.removed.includes(id)) {
        state.removed.push(id)
        delete state.updated[id]
      }
    },
  },
})

export const { productAdded, productUpdated, productRemoved } = productsSlice.actions
export const selectProductChanges = (state: RootState) => state.products
export default productsSlice.reducer
