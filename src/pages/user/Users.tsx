import './user.css'
import { useEffect, useRef, useState } from 'react'
import CartIcon from '../../assets/cart.svg?react'
import EditIcon from '../../assets/edit.svg?react'
import PlusIcon from '../../assets/plus.svg?react'
import SearchIcon from '../../assets/search.svg?react'
import TrashIcon from '../../assets/trash.svg?react'
import UserIcon from '../../assets/user.svg?react'
import api, { apiError } from '../../axios/axios'
import DeleteConfirmation from '../../components/DeleteConfirmation'
import TablePagination from '../../components/TablePagination'
import Modal from '../../components/Modal'
import UserCarts from '../../components/UserCarts'
import UserDetail from '../../components/UserDetail'
import UserForm from '../../components/UserForm'
import type { Cart, CartsResponse } from '../../type/cart'
import type { UserInput, UserListItem } from '../../type/user'
import { fetchUserPage, formatUserAddress, readUserChanges, saveUserChanges, userPageSize } from '../../userDirectory'
import type { UserChanges } from '../../userDirectory'
import UserTableSkeleton from './UserTableSkeleton'

type UserAction =
  | { kind: 'add' }
  | { kind: 'view' | 'carts' | 'edit' | 'delete'; user: UserListItem }

export default function Users() {
  const directory = useRef<UserListItem[] | null>(null)
  const [users, setUsers] = useState<UserListItem[]>([])
  const [total, setTotal] = useState(0)
  const [changes, setChanges] = useState(readUserChanges)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [attempt, setAttempt] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [action, setAction] = useState<UserAction | null>(null)
  const [cartBusy, setCartBusy] = useState(false)
  const [cartOwnerIds, setCartOwnerIds] = useState<Set<number> | null>()

  useEffect(() => {
    const controller = new AbortController()
    api.get<CartsResponse<Pick<Cart, 'userId'>>>('/carts', {
      params: { limit: 0, select: 'userId' },
      signal: controller.signal,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setCartOwnerIds(new Set(data.carts.map((cart) => cart.userId)))
    }).catch(() => {
      if (!controller.signal.aborted) setCartOwnerIds(null)
    })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const result = await fetchUserPage(page, search, changes, directory, controller.signal)
        if (controller.signal.aborted) return
        const lastPage = Math.max(1, Math.ceil(result.total / userPageSize))
        setTotal(result.total)
        if (page > lastPage) {
          setPage(lastPage)
          return
        }
        setUsers(result.users)
        setLoading(false)
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(apiError(error, 'Could not load users. Please try again.'))
          setLoading(false)
        }
      }
    }, search.trim() && page === 1 ? 200 : 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [attempt, changes, page, search])

  const lastPage = Math.max(1, Math.ceil(total / userPageSize))
  const offset = (page - 1) * userPageSize

  function hasNoCart(userId: number) {
    return userId < 0 || (cartOwnerIds != null && !cartOwnerIds.has(userId))
  }

  function startLoading() {
    setLoading(true)
    setError('')
  }

  function changePage(next: number) {
    startLoading()
    setPage(next)
  }

  function closeDialog() {
    setAction(null)
  }

  function persist(next: UserChanges) {
    saveUserChanges(next)
    startLoading()
    setChanges(next)
  }

  async function saveUser(input: UserInput) {
    if (action?.kind === 'add') {
      await api.post('/users/add', input)
      const id = Math.min(0, ...changes.added.map((user) => user.id)) - 1
      persist({ ...changes, added: [{ ...input, id }, ...changes.added] })
      setSearch('')
      setPage(1)
      setStatus('User added.')
    } else if (action?.kind === 'edit') {
      const { user } = action
      const next = { ...user, ...input }
      if (user.id < 0) {
        persist({ ...changes, added: changes.added.map((entry) => entry.id === user.id ? next : entry) })
      } else {
        await api.patch('/users/' + user.id, input)
        persist({ ...changes, updated: { ...changes.updated, [user.id]: next } })
      }
      setStatus('User updated.')
    }
  }

  async function deleteUser() {
    if (action?.kind !== 'delete') return
    const { id } = action.user
    if (id < 0) {
      persist({ ...changes, added: changes.added.filter((entry) => entry.id !== id) })
    } else {
      await api.delete('/users/' + id)
      persist({ ...changes, removed: [...changes.removed, id] })
    }
    setStatus('User deleted.')
  }

  const pagination = {
    page,
    pageCount: lastPage,
    offset,
    visibleCount: loading || error ? 0 : users.length,
    total,
    disabled: loading || !!error,
    onPageChange: changePage,
  }

  return (
    <section className="table-panel min-h-[calc(100dvh-5rem)]">
      <div className="table-toolbar">
        <h1 className="page-heading">User list</h1>
        <button type="button" className="button button-primary" onClick={() => setAction({ kind: 'add' })}>
          <PlusIcon aria-hidden="true" className="icon-small" /> Add user
        </button>
      </div>
      <div className="table-toolbar mt-3">
        <label className="relative block w-full sm:w-64 lg:w-72">
          <span className="sr-only">Search users</span>
          <input
            type="search"
            className="field search-field"
            placeholder="Search anything here…"
            value={search}
            onChange={(event) => { startLoading(); setSearch(event.target.value); setPage(1) }}
          />
          <SearchIcon aria-hidden="true" className="search-icon" />
        </label>
        <TablePagination label="User pages" {...pagination} />
      </div>
      <p role="status" className="sr-only">{loading ? 'Loading users…' : status}</p>
      {error && (
        <div className="table-error">
          <p role="alert">{error}</p>
          <button type="button" className="button button-outline" onClick={() => { startLoading(); directory.current = null; setAttempt(attempt + 1) }}>Retry</button>
        </div>
      )}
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
          <tbody className={`divided-rows ${loading ? 'skeleton-pulse' : ''}`}>
            {loading && <UserTableSkeleton rowCount={userPageSize} />}
            {!loading && !error && users.map((user) => (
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
      <div className="table-pagination-footer">
        <TablePagination label="User pages below the table" {...pagination} />
      </div>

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
