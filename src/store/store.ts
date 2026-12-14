import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { baseApi } from '@/services/baseApi'
import { authApi } from '@/services/authApi'
import authReducer from '@/store/slices/authSlice'
import { saveSession } from '@/store/authStorage'
import usersReducer, { userAdded, userRemoved, userUpdated } from '@/store/slices/usersSlice'
import { saveUserChanges } from '@/store/userStorage'
import productsReducer, { productAdded, productRemoved, productUpdated } from '@/store/slices/productsSlice'
import cartsReducer from '@/store/slices/cartsSlice'
import postsReducer from '@/store/slices/postsSlice'
import commentsReducer from '@/store/slices/commentsSlice'
import { saveProductChanges } from '@/store/productStorage'

const listenerMiddleware = createListenerMiddleware()

export const store = configureStore({
  reducer: {
    auth: authReducer,
    users: usersReducer,
    products: productsReducer,
    carts: cartsReducer,
    posts: postsReducer,
    comments: commentsReducer,
    [baseApi.reducerPath]: baseApi.reducer,
  },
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

listenerMiddleware.startListening.withTypes<RootState>()({
  matcher: isAnyOf(productAdded, productUpdated, productRemoved),
  effect: (_action, { getState }) => saveProductChanges(getState().products),
})

listenerMiddleware.startListening.withTypes<RootState>()({
  predicate: (action, current, previous) => current.auth.tokens !== previous.auth.tokens
    || authApi.endpoints.getCurrentUser.matchFulfilled(action),
  effect: (_action, { getState, dispatch }) => {
    const { tokens } = getState().auth
    saveSession(tokens)
    if (!tokens) dispatch(baseApi.util.resetApiState())
  },
})

export function checkSession() {
  return authApi.endpoints.getCurrentUser.initiate(undefined, { subscribe: false, forceRefetch: true })
}

if (store.getState().auth.status === 'checking') void store.dispatch(checkSession())
