import { useTranslation } from 'react-i18next'
import UserIcon from '@/assets/user.svg?react'
import { useFormatters } from '@/i18n/formatters'
import ThumbIcon from '@/assets/thumb.svg?react'
import CommentsIcon from '@/assets/comments.svg?react'
import EyeIcon from '@/assets/eye.svg?react'
import type { Post } from '@/type/post'
import { usePostAuthor } from '@/pages/post/usePostAuthor'
import PostTags from './PostTags'

interface Props {
  post: Post
  onOpen: () => void
}

export default function PostCard({ post, onOpen }: Props) {
  const { t } = useTranslation('posts')
  const { formatNumber } = useFormatters()
  const author = usePostAuthor(post.userId)
  return (
    <article className="post-card">
      <header className="media-row">
        {author?.image ? (
          <img src={author.image} alt="" loading="lazy" className="size-10 shrink-0 rounded-full bg-surface-muted object-cover" />
        ) : (
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-muted">
            <UserIcon aria-hidden="true" className="size-4" />
          </span>
        )}
        <div className="min-w-0 wrap-anywhere">
          <p className="text-body-sm font-semibold">{author ? `${author.firstName} ${author.lastName}` : t('author.unknown', { id: post.userId })}</p>
          {author && <p className="muted-caption">@{author.username}</p>}
        </div>
      </header>
      <div className="post-card-content">
        <h2 className="text-h3 leading-tight font-semibold tracking-tight">
          <button type="button" className="text-start wrap-anywhere hover:underline" onClick={onOpen}>{post.title}</button>
        </h2>
        <p className="text-body-sm leading-relaxed whitespace-pre-wrap wrap-anywhere sm:text-body">{post.body}</p>
        {post.tags.length > 0 && <PostTags tags={post.tags} />}
      </div>
      <footer className="post-card-footer">
        <dl className="flex flex-wrap gap-x-4 gap-y-1 text-caption tabular-nums">
          <div className="post-card-stat">
            <dt className="text-text-muted">
              <span className="sr-only">{t('metrics.likes')}</span>
              <ThumbIcon aria-hidden="true" className="size-4" />
            </dt>
            <dd className="font-semibold">{formatNumber(post.reactions.likes)}</dd>
          </div>
          <div className="post-card-stat">
            <dt className="text-text-muted">
              <span className="sr-only">{t('metrics.dislikes')}</span>
              <ThumbIcon aria-hidden="true" className="size-4 -scale-y-100" />
            </dt>
            <dd className="font-semibold">{formatNumber(post.reactions.dislikes)}</dd>
          </div>
          <div className="post-card-stat">
            <dt className="text-text-muted">
              <span className="sr-only">{t('metrics.views')}</span>
              <EyeIcon aria-hidden="true" className="size-4" />
            </dt>
            <dd className="font-semibold">{formatNumber(post.views)}</dd>
          </div>
        </dl>
        <button type="button" className="button button-outline" aria-label={t('comments.openLabel', { title: post.title })} title={t('comments.open')} onClick={onOpen}>
          <CommentsIcon aria-hidden="true" className="size-4" />
        </button>
      </footer>
    </article>
  )
}
