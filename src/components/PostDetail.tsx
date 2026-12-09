import { useEffect, useId, useState } from 'react'
import ThumbIcon from '@/assets/thumb.svg?react'
import CommentsIcon from '@/assets/comments.svg?react'
import EyeIcon from '@/assets/eye.svg?react'
import UserIcon from '@/assets/user.svg?react'
import api, { apiError } from '@/axios/axios'
import type { Post, PostComment, PostCommentsResponse } from '@/type/post'
import { usePostAuthor } from '@/pages/post/usePostAuthor'
import PostTags from './PostTags'

export default function PostDetail({ post }: { post: Post }) {
  const author = usePostAuthor(post.userId)
  const commentsHeading = useId()
  const [comments, setComments] = useState<PostComment[]>()
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    api.get<PostCommentsResponse>('/posts/' + post.id + '/comments', { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setComments(data.comments)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) setError(apiError(error, 'Could not load comments.'))
      })
    return () => controller.abort()
  }, [post.id, attempt])

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <div className="media-row">
          {author?.image ? (
            <img src={author.image} alt="" className="size-10 shrink-0 rounded-full bg-surface-muted object-cover" />
          ) : (
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-muted">
              <UserIcon aria-hidden="true" className="size-4" />
            </span>
          )}
          <p className="muted-body-text min-w-0 wrap-anywhere">{author ? `${author.firstName} ${author.lastName} · @${author.username}` : `User #${post.userId}`}</p>
        </div>
        <p className="text-body leading-relaxed whitespace-pre-wrap wrap-anywhere">{post.body}</p>
        {post.tags.length > 0 && <PostTags tags={post.tags} />}
        <dl className="flex flex-wrap gap-x-5 gap-y-2 text-body-sm">
          <div className="post-detail-stat items-center">
            <dt className="text-text-muted">
              <span className="sr-only">Views</span>
              <EyeIcon aria-hidden="true" className="size-4" />
            </dt>
            <dd className="font-medium">{post.views.toLocaleString('en-US')}</dd>
          </div>
          <div className="post-detail-stat items-center">
            <dt className="text-text-muted">
              <span className="sr-only">Likes</span>
              <ThumbIcon aria-hidden="true" className="size-4" />
            </dt>
            <dd className="font-medium">{post.reactions.likes.toLocaleString('en-US')}</dd>
          </div>
          <div className="post-detail-stat items-center">
            <dt className="text-text-muted">
              <span className="sr-only">Dislikes</span>
              <ThumbIcon aria-hidden="true" className="size-4 -scale-y-100" />
            </dt>
            <dd className="font-medium">{post.reactions.dislikes.toLocaleString('en-US')}</dd>
          </div>
        </dl>
      </div>

      <section aria-labelledby={commentsHeading} className="space-y-3 border-t border-divider pt-4">
        <h3 id={commentsHeading} className="detail-heading flex items-center gap-2">
          <span className="sr-only">Comments</span>
          <CommentsIcon aria-hidden="true" className="size-5" />
          {comments && <span>{comments.length.toLocaleString('en-US')}</span>}
        </h3>
        {!comments && !error && <p role="status" className="muted-body-text">Loading comments…</p>}
        {error && (
          <div className="feedback-row">
            <p role="alert">{error}</p>
            <button type="button" className="button button-outline" onClick={() => { setError(''); setAttempt(attempt + 1) }}>Retry comments</button>
          </div>
        )}
        {comments?.length === 0 && <p className="muted-body-text">No comments yet.</p>}
        {!!comments?.length && (
          <ul className="space-y-3">
            {comments.map((comment) => (
              <li key={comment.id} className="bordered-card">
                <div className="card-header-row">
                  <div>
                    <p className="text-body-sm font-semibold">{comment.user.fullName}</p>
                    <p className="muted-caption">@{comment.user.username}</p>
                  </div>
                  <p className="muted-caption flex items-center gap-1">
                    <ThumbIcon aria-hidden="true" className="size-4" />
                    {comment.likes.toLocaleString('en-US')}
                    <span className="sr-only">{comment.likes === 1 ? 'like' : 'likes'}</span>
                  </p>
                </div>
                <p className="mt-2 text-body-sm whitespace-pre-wrap wrap-anywhere">{comment.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
