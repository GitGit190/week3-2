import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { baseApi } from '@/services/baseApi'
import usersReducer, { userAdded, userRemoved, userUpdated } from '@/store/slices/usersSlice'
import { saveUserChanges } from '@/store/userStorage'

const listenerMiddleware = createListenerMiddleware()

export const store = configureStore({
  reducer: { users: usersReducer, [baseApi.reducerPath]: baseApi.reducer },
  middleware: getDefaultMiddleware => getDefaultMiddleware()
    .prepend(listenerMiddleware.middleware)
    .concat(baseApi.middleware),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
export type AppStore = typeof store

listenerMiddleware.startListening.withTypes<RootState>()({
  matcher: isAnyOf(userAdded, userUpdated, userRemoved),
  effect: (_action, { getState }) => saveUserChanges(getState().users),
})
