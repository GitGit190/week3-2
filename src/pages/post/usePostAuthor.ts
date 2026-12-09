import { skipToken } from '@reduxjs/toolkit/query'
import { useGetPostAuthorQuery } from '@/services/usersApi'
import { useAppSelector } from '@/store/hooks'

export function usePostAuthor(id: number) {
  const removed = useAppSelector(state => state.users.removed.includes(id))
  const local = useAppSelector(state => id < 0
    ? state.users.added.find(user => user.id === id)
    : state.users.updated[id])
  const { currentData } = useGetPostAuthorQuery(removed || local || id < 0 ? skipToken : id)
  return removed ? undefined : local ?? currentData ?? undefined
}
