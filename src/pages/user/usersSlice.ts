import { createAsyncThunk, createEntityAdapter, createSlice } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { isAxiosError } from 'axios'
import type { RootState } from '../../app/store'
import api from '../../axios/axios'
import type { PostAuthor } from '../../type/post'
import type { UserListItem } from '../../type/user'
import { readUserChanges } from './userDirectory'
import type { UserChanges } from './userDirectory'

type CachedUser = UserListItem | PostAuthor
const usersAdapter = createEntityAdapter<CachedUser>()

function getLocalUsers(changes: UserChanges) {
  return [...changes.added, ...Object.values(changes.updated)]
    .filter(user => !changes.removed.includes(user.id))
}

function initialState() {
  const changes = readUserChanges()
  const state = usersAdapter.getInitialState({
    changes,
    authorRequests: {} as Partial<Record<number, 'pending' | 'missing'>>,
  })
  return usersAdapter.upsertMany(state, getLocalUsers(changes))
}

type UsersState = ReturnType<typeof initialState>
const authorSelect = 'id,firstName,lastName,username,image'
const authorRequestLimit = 3
const activeAuthorRequests = new Set<Promise<void>>()

export const fetchPostAuthor = createAsyncThunk<PostAuthor | undefined, number, {
  state: { users: UsersState }
  rejectValue: 'missing'
}>('users/fetchPostAuthor', async (id, { getState, rejectWithValue, signal }) => {
  while (activeAuthorRequests.size >= authorRequestLimit) {
    await Promise.race(activeAuthorRequests)
  }

  const { users } = getState()
  if (signal.aborted || users.entities[id] || users.changes.removed.includes(id)) return

  const request = api.get<PostAuthor>(`/users/${id}`, { params: { select: authorSelect }, signal })
  const settled = request.then(() => {}, () => {})
  activeAuthorRequests.add(settled)
  try {
    return (await request).data
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return rejectWithValue('missing')
    throw error
  } finally {
    activeAuthorRequests.delete(settled)
  }
}, {
  condition(id, { getState }) {
    const { users } = getState()
    return !users.entities[id] && !users.authorRequests[id] && !users.changes.removed.includes(id)
  },
})

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {
    usersReceived(state, { payload }: PayloadAction<UserListItem[]>) {
      const users = payload
        .flatMap(user => {
          if (state.changes.removed.includes(user.id)) return []
          if (user.id >= 0) return [state.changes.updated[user.id] ?? user]
          const local = state.changes.added.find(entry => entry.id === user.id)
          return local ? [local] : []
        })
      usersAdapter.upsertMany(state, users)
    },
    userChangesSaved(state, { payload }: PayloadAction<{ changes: UserChanges; removedId?: number }>) {
      const { changes, removedId } = payload
      state.changes = changes
      usersAdapter.upsertMany(state, getLocalUsers(changes))
      if (removedId !== undefined) usersAdapter.removeOne(state, removedId)
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchPostAuthor.pending, (state, { meta }) => {
        state.authorRequests[meta.arg] = 'pending'
      })
      .addCase(fetchPostAuthor.fulfilled, (state, { payload, meta }) => {
        delete state.authorRequests[meta.arg]
        if (payload && !state.entities[meta.arg] && !state.changes.removed.includes(meta.arg)) {
          usersAdapter.upsertOne(state, payload)
        }
      })
      .addCase(fetchPostAuthor.rejected, (state, { payload, meta }) => {
        if (payload === 'missing') state.authorRequests[meta.arg] = 'missing'
        else delete state.authorRequests[meta.arg]
      })
  },
})

export const { usersReceived, userChangesSaved } = usersSlice.actions
export const { selectEntities: selectUserEntities } = usersAdapter.getSelectors((state: RootState) => state.users)
export const selectUserChanges = (state: RootState) => state.users.changes
export default usersSlice.reducer
