import { createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/store/store'
import { readUserChanges } from '@/store/userStorage'
import type { UserInput, UserListItem } from '@/type/user'

const usersSlice = createSlice({
  name: 'users',
  initialState: readUserChanges,
  reducers: {
    userAdded(state, { payload }: PayloadAction<UserInput>) {
      const id = Math.min(0, ...state.added.map(user => user.id)) - 1
      state.added.unshift({ ...payload, id })
    },
    userUpdated(state, { payload }: PayloadAction<UserListItem>) {
      const { id } = payload
      if (id < 0) {
        const index = state.added.findIndex(user => user.id === id)
        if (index >= 0) state.added[index] = payload
      } else if (!state.removed.includes(id)) {
        state.updated[id] = payload
      }
    },
    userRemoved(state, { payload: id }: PayloadAction<number>) {
      if (id < 0) {
        state.added = state.added.filter(user => user.id !== id)
      } else if (!state.removed.includes(id)) {
        state.removed.push(id)
        delete state.updated[id]
      }
    },
  },
})

export const { userAdded, userUpdated, userRemoved } = usersSlice.actions
export const selectUserChanges = (state: RootState) => state.users
export default usersSlice.reducer
