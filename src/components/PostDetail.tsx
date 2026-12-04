import { useEffect, useId, useState } from 'react'
import api, { apiError } from '../axios/axios'
import type { Post, PostAuthor, PostComment, PostCommentsResponse } from '../type/post'
import PostTags from './PostTags'

export default function PostDetail({ post, author }: { post: Post; author?: PostAuthor }) {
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
        <p className="muted-body-text">{author ? `${author.firstName} ${author.lastName} · @${author.username}` : `User #${post.userId}`}</p>
        <p className="text-body leading-relaxed whitespace-pre-wrap wrap-anywhere">{post.body}</p>
        {post.tags.length > 0 && <PostTags tags={post.tags} />}
        <dl className="flex flex-wrap gap-x-5 gap-y-2 text-body-sm">
          <div className="post-detail-stat"><dt className="text-text-muted">Views</dt><dd className="font-medium">{post.views.toLocaleString('en-US')}</dd></div>
          <div className="post-detail-stat"><dt className="text-text-muted">Likes</dt><dd className="font-medium">{post.reactions.likes.toLocaleString('en-US')}</dd></div>
          <div className="post-detail-stat"><dt className="text-text-muted">Dislikes</dt><dd className="font-medium">{post.reactions.dislikes.toLocaleString('en-US')}</dd></div>
        </dl>
      </div>

      <section aria-labelledby={commentsHeading} className="space-y-3 border-t border-divider pt-4">
        <h3 id={commentsHeading} className="detail-heading">Comments{comments && ` (${comments.length})`}</h3>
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
                  <p className="muted-caption">{comment.likes} {comment.likes === 1 ? 'like' : 'likes'}</p>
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
