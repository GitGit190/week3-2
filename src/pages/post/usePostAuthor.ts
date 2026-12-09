import { skipToken } from '@reduxjs/toolkit/query'
import { useGetPostAuthorQuery } from '@/services/usersApi'
import { useAppSelector } from '@/store/hooks'
import type { PostAuthor } from '@/type/post'

const authorFields = [
  'id', 'firstName', 'lastName', 'username', 'image',
] as const satisfies readonly (keyof PostAuthor)[]

export function usePostAuthor(id: number) {
  const removed = useAppSelector(state => state.users.removed.includes(id))
  const local = useAppSelector(state => id < 0
    ? state.users.added.find(user => user.id === id)
    : state.users.updated[id])
  const { currentData } = useGetPostAuthorQuery(
    removed || local || id < 0 ? skipToken : { id, fields: authorFields },
  )
  return removed ? undefined : local ?? currentData ?? undefined
}
