import { Trans, useTranslation } from 'react-i18next'
import './user.css'
import { useCallback, useRef, useState } from 'react'
import { useFormatters } from '@/i18n/formatters'
import EditIcon from '@/assets/edit.svg?react'
import CartIcon from '@/assets/cart.svg?react'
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
import VirtualTableBody from '@/components/VirtualTableBody'
import { tableScrollConfig } from '@/tableScrollConfig'
import { useInfiniteTable } from '@/useInfiniteTable'
import { useVirtualWindowList } from '@/useVirtualWindowList'
import Modal from '@/components/Modal'
import Input from '@/components/Input'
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
  const { t } = useTranslation(['users', 'common'])
  const { formatNumber } = useFormatters()
  const layoutRef = useRef<HTMLElement>(null)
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
  })
  const { rows: users, loading, error } = scroll
  const { listRef, virtualizer, scrollToStartIfPastList } =
    useVirtualWindowList<HTMLTableSectionElement, HTMLTableRowElement>(users, 136, layoutRef)
  const initialLoading = loading && users.length === 0

  function closeDialog() {
    setAction(null)
  }

  async function saveUser(input: UserInput) {
    if (action?.kind === 'add') {
      await addUser(input).unwrap()
      dispatch(userAdded(input))
      setSearch('')
      setStatus('status.added')
    } else if (action?.kind === 'edit') {
      const { user } = action
      if (user.id >= 0) await updateUser({ id: user.id, input }).unwrap()
      dispatch(userUpdated({ ...user, ...input }))
      setStatus('status.updated')
    }
    scroll.reset()
  }

  async function deleteUser() {
    if (action?.kind !== 'delete') return
    const { id } = action.user
    if (id >= 0) await removeUser(id).unwrap()
    dispatch(userRemoved(id))
    scroll.reset()
    setStatus('status.deleted')
  }

  return (
    <section ref={layoutRef} className="table-panel min-h-[calc(100dvh-5rem)]">
      <h1 className="page-heading">{t('list.heading')}</h1>
      <div className="sticky top-0 z-10 -mx-4 mt-1 bg-accent px-4 py-2 sm:-mx-7 sm:px-7">
        <div className="flex items-center justify-between gap-2">
          <label className="relative block min-w-0 flex-1 sm:max-w-64 lg:max-w-72">
            <span className="sr-only">{t('list.searchLabel')}</span>
            <Input
              type="search"
              className="search-field"
              placeholder={t('list.searchPlaceholder')}
              value={search}
              onChange={(event) => {
                const next = event.target.value
                setSearch(next)
                if (normalizeUserSearch(next) !== query) {
                  scrollToStartIfPastList()
                  scroll.reset()
                }
              }}
            />
            <SearchIcon aria-hidden="true" focusable="false" className="search-icon" />
          </label>
          <button type="button" className="button button-primary shrink-0 max-md:size-9 max-md:p-0" aria-label={t('actions.add')} onClick={() => setAction({ kind: 'add' })}>
            <PlusIcon aria-hidden="true" focusable="false" className="icon-small" />
            <span className="max-md:hidden">{t('actions.add')}</span>
          </button>
        </div>
      </div>
      <p role="status" className="sr-only">{initialLoading ? t('list.loading') : status && t(status)}</p>
      <div className="table-scroll">
        <table aria-busy={loading} className="responsive-table virtual-table">
          <thead className="table-header">
            <tr>
              <th scope="col" className="table-heading px-2 lg:w-[29%]">{t('fields.user')}</th>
              <th scope="col" className="table-secondary table-heading lg:w-[20%]">{t('fields.address')}</th>
              <th scope="col" className="table-secondary table-heading lg:w-[10%]">{t('fields.gender')}</th>
              <th scope="col" className="table-secondary table-heading lg:w-[17%]">{t('fields.phone')}</th>
              <th scope="col" className="table-secondary table-heading lg:w-[6%]">{t('fields.age')}</th>
              <th scope="col" className="table-heading text-end max-lg:w-20 max-md:w-10 lg:px-2">{t('list.actions')}</th>
            </tr>
          </thead>
          <VirtualTableBody
            rows={users}
            bodyRef={listRef}
            virtualizer={virtualizer}
            skeleton={initialLoading ? <UserTableSkeleton rowCount={tableScrollConfig.skeletonRows} /> : undefined}
            renderCells={user => (
              <>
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
                    <div className="mt-3 ps-1 text-caption wrap-anywhere">
                      <Trans ns="users" i18nKey="list.company" values={{ name: user.company.name }} components={{ label: <span className="font-semibold" /> }} />
                      <p className="mt-0.5 text-text-muted">{[user.company.title, user.company.department].filter(Boolean).join(' · ')}</p>
                    </div>
                  )}
                  <dl className="table-mobile-details">
                    <div className="min-w-0">
                      <dt className="text-text-muted">{t('fields.address')}</dt>
                      <dd className="wrap-anywhere">{formatUserAddress(user.address) || '—'}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-text-muted">{t('fields.phone')}</dt>
                      <dd className="wrap-anywhere">{user.phone || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">{t('fields.gender')}</dt>
                      <dd className="capitalize wrap-anywhere">{user.gender || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">{t('fields.age')}</dt>
                      <dd>{user.age == null ? '—' : formatNumber(user.age)}</dd>
                    </div>
                  </dl>
                </th>
                <td className="table-secondary wrap-anywhere">{formatUserAddress(user.address) || '—'}</td>
                <td className="table-secondary capitalize">{user.gender}</td>
                <td className="table-secondary whitespace-nowrap">{user.phone}</td>
                <td className="table-secondary">{user.age == null ? null : formatNumber(user.age)}</td>
                <td className="user-table-actions">
                  <div className="table-action-buttons">
                    <button type="button" className="button table-action-filled table-action-compact" aria-label={t('actions.editLabel', { name: user.firstName + ' ' + user.lastName })} onClick={() => setAction({ kind: 'edit', user })}>
                      <EditIcon aria-hidden="true" className="icon-small" /><span className="max-lg:hidden">{t('common:actions.edit')}</span>
                    </button>
                    <button type="button" className="button button-outline table-action-compact" aria-label={t('actions.deleteLabel', { name: user.firstName + ' ' + user.lastName })} onClick={() => setAction({ kind: 'delete', user })}>
                      <TrashIcon aria-hidden="true" className="icon-small" /><span className="max-lg:hidden">{t('common:actions.delete')}</span>
                    </button>
                  </div>
                  <div className="user-table-cart-action">
                    <button type="button" className="button button-outline table-action-compact" aria-label={t('actions.cartsLabel', { name: user.firstName + ' ' + user.lastName })} onClick={() => setAction({ kind: 'carts', user })}>
                      <CartIcon aria-hidden="true" className="icon-small" /><span className="max-lg:hidden">{t('actions.carts')}</span>
                    </button>
                  </div>
                </td>
              </>
            )}
          />
        </table>
        {!loading && !error && users.length === 0 && <p className="table-empty">{t('list.empty')}</p>}
      </div>
      <TableScrollFooter {...scroll} hasRows={users.length > 0} error={error ? t('errors.load') : ''} loadingMore={t('list.loadingMore')} loadMoreLabel={t('list.loadMore')} />

      {(action?.kind === 'add' || action?.kind === 'edit') && (
        <UserForm user={action.kind === 'edit' ? action.user : undefined} onClose={closeDialog} onSave={saveUser} />
      )}
      {action?.kind === 'delete' && (
        <DeleteConfirmation
          title={t('actions.delete')}
          message={<Trans ns="users" i18nKey="actions.deleteConfirm" values={{ name: action.user.firstName + ' ' + action.user.lastName }} />}
          onClose={closeDialog}
          onConfirm={deleteUser}
        />
      )}
      {action?.kind === 'view' && (
        <Modal title={t('actions.view')} onClose={closeDialog} wide>
          <UserDetail user={action.user} />
        </Modal>
      )}
      {action?.kind === 'carts' && (
        <Modal title={t('actions.cartsLabel', { name: action.user.firstName + ' ' + action.user.lastName })} onClose={closeDialog} wide busy={cartBusy}>
          <UserCarts userId={action.user.id} onBusyChange={setCartBusy} />
        </Modal>
      )}
    </section>
  )
}
