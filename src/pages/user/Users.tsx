import './user.css'
import { useCallback, useState } from 'react'
import EditIcon from '@/assets/edit.svg?react'
import PlusIcon from '@/assets/plus.svg?react'
import SearchIcon from '@/assets/search.svg?react'
import TrashIcon from '@/assets/trash.svg?react'
import UserIcon from '@/assets/user.svg?react'
import {
  useAddUserMutation, useDeleteUserMutation, useLazyGetUserDirectoryQuery, useLazyGetUsersQuery, useUpdateUserMutation,
} from '@/services/usersApi'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import DeleteConfirmation from '@/components/DeleteConfirmation'
import TableScrollFooter from '@/components/TableScrollFooter'
import { tableScrollConfig } from '@/tableScrollConfig'
import { useInfiniteTable } from '@/useInfiniteTable'
import Modal from '@/components/Modal'
import UserCarts from '@/components/UserCarts'
import UserDetail from '@/components/UserDetail'
import UserForm from '@/components/UserForm'
import type { UserInput, UserProfile, UserTableRow } from '@/type/user'
import { formatUserAddress, getUserPage, normalizeUserSearch, toUserTableRows } from './userTransforms'
import { selectUserChanges, userAdded, userRemoved, userUpdated } from '@/store/slices/usersSlice'
import UserTableSkeleton from './UserTableSkeleton'

const userListFields = [
  'id', 'firstName', 'lastName',
  'age', 'gender',
  'email', 'phone',
  'username', 'role',
  'address', 'company', 'image',
] as const satisfies readonly (keyof UserProfile)[]

type UserAction =
  | { kind: 'add' }
  | { kind: 'view' | 'carts' | 'edit' | 'delete'; user: UserTableRow }

export default function Users() {
  const dispatch = useAppDispatch()
  const changes = useAppSelector(selectUserChanges)
  const [getUsers] = useLazyGetUsersQuery()
  const [getDirectory] = useLazyGetUserDirectoryQuery()
  const [addUser] = useAddUserMutation()
  const [updateUser] = useUpdateUserMutation()
  const [removeUser] = useDeleteUserMutation()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [action, setAction] = useState<UserAction | null>(null)
  const [cartBusy, setCartBusy] = useState(false)

  const query = normalizeUserSearch(search)
  const fetchBatch = useCallback(async (skip: number, limit: number, signal: AbortSignal) => {
    if (query || changes.added.length || changes.removed.length || Object.keys(changes.updated).length) {
      // The source directory is shared by every search, including when the search text changes mid-request.
      const directory = await getDirectory({ fields: userListFields }, true).unwrap()
      signal.throwIfAborted()
      return getUserPage(toUserTableRows(directory), changes, query, skip, limit)
    }

    const request = getUsers({ skip, limit, fields: userListFields }, true)
    const abort = () => request.abort()
    signal.addEventListener('abort', abort, { once: true })
    try {
      const { users, total } = await request.unwrap()
      return { rows: toUserTableRows(users), total }
    } finally {
      signal.removeEventListener('abort', abort)
    }
  }, [changes, getDirectory, getUsers, query])
  const scroll = useInfiniteTable<UserTableRow>(fetchBatch, tableScrollConfig.users, {
    searching: !!query,
    paused: action !== null,
    errorMessage: 'Could not load users. Please try again.',
  })
  const { rows: users, loading, error } = scroll
  const initialLoading = loading && users.length === 0

  function closeDialog() {
    setAction(null)
  }

  async function saveUser(input: UserInput) {
    if (action?.kind === 'add') {
      await addUser(input).unwrap()
      dispatch(userAdded(input))
      setSearch('')
      setStatus('User added.')
    } else if (action?.kind === 'edit') {
      const { user } = action
      if (user.id >= 0) await updateUser({ id: user.id, input }).unwrap()
      dispatch(userUpdated({ ...user, ...input }))
      setStatus('User updated.')
    }
    scroll.reset()
  }

  async function deleteUser() {
    if (action?.kind !== 'delete') return
    const { id } = action.user
    if (id >= 0) await removeUser(id).unwrap()
    dispatch(userRemoved(id))
    scroll.reset()
    setStatus('User deleted.')
  }

  return (
    <section className="table-panel min-h-[calc(100dvh-5rem)]">
      <div className="table-toolbar">
        <h1 className="page-heading">User list</h1>
        <button type="button" className="button button-primary shrink-0 max-md:size-9 max-md:p-0" aria-label="Add user" onClick={() => setAction({ kind: 'add' })}>
          <PlusIcon aria-hidden="true" focusable="false" className="icon-small" />
          <span className="max-md:hidden">Add user</span>
        </button>
      </div>
      <div className="table-toolbar mt-3">
        <label className="relative block w-full sm:w-64 lg:w-72">
          <span className="sr-only">Search users by name or email</span>
          <input
            type="search"
            className="field search-field"
            placeholder="Search by name or email…"
            value={search}
            onChange={(event) => {
              const next = event.target.value
              setSearch(next)
              if (normalizeUserSearch(next) !== query) scroll.reset()
            }}
          />
          <SearchIcon aria-hidden="true" className="search-icon" />
        </label>
      </div>
      <p role="status" className="sr-only">{initialLoading ? 'Loading users…' : status}</p>
      <div className="table-scroll">
        <table aria-busy={loading} className="responsive-table">
          <thead className="table-header">
            <tr>
              <th scope="col" className="table-heading px-2 lg:w-[29%]">User</th>
              <th scope="col" className="table-secondary table-heading w-[25%]">Address</th>
              <th scope="col" className="table-secondary table-heading">Gender</th>
              <th scope="col" className="table-secondary table-heading">Phone</th>
              <th scope="col" className="table-secondary table-heading">Age</th>
              <th scope="col" className="table-heading text-right max-lg:w-20 max-md:w-10 lg:px-2">Actions</th>
            </tr>
          </thead>
          <tbody className={`divided-rows ${initialLoading ? 'skeleton-pulse' : ''}`}>
            {initialLoading && <UserTableSkeleton rowCount={tableScrollConfig.skeletonRows} />}
            {users.map((user) => (
              <tr key={user.id} className="align-top hover:bg-surface-hover">
                <th scope="row" className="px-2 py-4 font-normal">
                  <button type="button" onClick={() => setAction({ kind: 'view', user })} className="table-row-link">
                    {user.image
                      ? <img src={user.image} alt="" loading="lazy" className="size-11 shrink-0 rounded-full bg-accent-muted object-cover" />
                      : <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent-muted"><UserIcon aria-hidden="true" className="size-4" /></span>}
                    <span className="min-w-0">
                      <span className="block font-semibold wrap-anywhere md:text-h4">{user.firstName} {user.lastName}</span>
                      <span className="block break-all text-caption text-text-muted">{user.email}</span>
                    </span>
                  </button>
                  {user.company?.name && (
                    <div className="mt-3 pl-1 text-caption wrap-anywhere">
                      <span className="font-semibold">Company </span>{user.company.name}
                      <p className="mt-0.5 text-text-muted">{[user.company.title, user.company.department].filter(Boolean).join(' · ')}</p>
                    </div>
                  )}
                  <dl className="table-mobile-details">
                    <div className="min-w-0">
                      <dt className="text-text-muted">Address</dt>
                      <dd className="wrap-anywhere">{formatUserAddress(user.address) || '—'}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-text-muted">Phone</dt>
                      <dd className="wrap-anywhere">{user.phone || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Gender</dt>
                      <dd className="capitalize wrap-anywhere">{user.gender || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Age</dt>
                      <dd>{user.age ?? '—'}</dd>
                    </div>
                  </dl>
                </th>
                <td className="table-secondary wrap-anywhere">{formatUserAddress(user.address) || '—'}</td>
                <td className="table-secondary capitalize">{user.gender}</td>
                <td className="table-secondary whitespace-nowrap">{user.phone}</td>
                <td className="table-secondary">{user.age}</td>
                <td className="user-table-actions">
                  <div className="table-action-buttons">
                    <button type="button" className="button table-action-filled table-action-compact" aria-label={`Edit ${user.firstName} ${user.lastName}`} onClick={() => setAction({ kind: 'edit', user })}>
                      <EditIcon aria-hidden="true" className="icon-small" /><span className="max-lg:hidden">Edit</span>
                    </button>
                    <button type="button" className="button button-outline table-action-compact" aria-label={`Delete ${user.firstName} ${user.lastName}`} onClick={() => setAction({ kind: 'delete', user })}>
                      <TrashIcon aria-hidden="true" className="icon-small" /><span className="max-lg:hidden">Delete</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && !error && users.length === 0 && <p className="table-empty">No users found.</p>}
      </div>
      <TableScrollFooter {...scroll} hasRows={users.length > 0} label="users"/>

      {(action?.kind === 'add' || action?.kind === 'edit') && (
        <UserForm user={action.kind === 'edit' ? action.user : undefined} onClose={closeDialog} onSave={saveUser} />
      )}
      {action?.kind === 'delete' && (
        <DeleteConfirmation
          title="Delete user"
          message={<>Delete <strong>{action.user.firstName} {action.user.lastName}</strong> from the user list?</>}
          onClose={closeDialog}
          onConfirm={deleteUser}
        />
      )}
      {(action?.kind === 'view' || action?.kind === 'carts') && (
        <Modal title={action.kind === 'view' ? 'User details' : `Carts for ${action.user.firstName} ${action.user.lastName}`} onClose={closeDialog} wide busy={cartBusy}>
          <div className="space-y-6">
            {action.kind === 'view' && <UserDetail user={action.user} />}
            <UserCarts userId={action.user.id} onBusyChange={setCartBusy} />
          </div>
        </Modal>
      )}
    </section>
  )
}
