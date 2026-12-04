import './post.css'
import { useCallback, useEffect, useRef, useState } from 'react'
import SearchIcon from '../../assets/search.svg?react'
import api, { apiError } from '../../axios/axios'
import Modal from '../../components/Modal'
import PostCard from '../../components/PostCard'
import PostDetail from '../../components/PostDetail'
import type { Post, PostAuthor, PostsResponse } from '../../type/post'
import type { UsersResponse } from '../../type/user'
import PostFeedSkeleton from './PostFeedSkeleton'

const pageSize = 10

export default function Posts() {
  const loadMoreTarget = useRef<HTMLDivElement>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [authors, setAuthors] = useState<Record<number, PostAuthor>>({})
  const [search, setSearch] = useState('')
  const [offset, setOffset] = useState(0)
  const [nextOffset, setNextOffset] = useState(0)
  const [total, setTotal] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedPost, setSelectedPost] = useState<Post | null>(null)

  const query = search.trim()
  const hasMore = nextOffset < total

  useEffect(() => {
    const controller = new AbortController()
    api.get<UsersResponse<PostAuthor>>('/users', {
      params: { limit: 0, select: 'id,firstName,lastName,username,image' },
      signal: controller.signal,
    }).then(({ data }) => {
      if (!controller.signal.aborted) setAuthors(Object.fromEntries(data.users.map((author) => [author.id, author])))
    }).catch(() => {
      // Posts can still identify the author by user ID when the profile request fails.
    })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await api.get<PostsResponse>(query ? '/posts/search' : '/posts', {
          params: { limit: pageSize, skip: offset, q: query || undefined },
          signal: controller.signal,
        })
        if (controller.signal.aborted) return

        setPosts((current) => {
          if (offset === 0) return data.posts
          const seen = new Set(current.map((post) => post.id))
          return [...current, ...data.posts.filter((post) => !seen.has(post.id))]
        })
        setTotal(data.total)
        setNextOffset(data.posts.length ? offset + data.posts.length : data.total)
        setLoading(false)
      } catch (error) {
        if (controller.signal.aborted) return
        setError(apiError(error, offset === 0 ? 'Could not load posts.' : 'Could not load more posts.'))
        setLoading(false)
      }
    }, query && offset === 0 ? 200 : 0)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [attempt, offset, query])

  const loadMore = useCallback(() => {
    if (loading || error || !hasMore) return
    setLoading(true)
    setOffset(nextOffset)
  }, [error, hasMore, loading, nextOffset])

  useEffect(() => {
    const target = loadMoreTarget.current
    if (!target || loading || error || !hasMore || selectedPost || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect()
        loadMore()
      }
    }, { rootMargin: '0px 0px 240px 0px' })
    observer.observe(target)
    return () => observer.disconnect()
  }, [error, hasMore, loadMore, loading, selectedPost])

  function changeSearch(value: string) {
    setSearch(value)
    if (value.trim() === query) return
    setPosts([])
    setOffset(0)
    setNextOffset(0)
    setTotal(0)
    setError('')
    setLoading(true)
  }

  function retry() {
    setError('')
    setLoading(true)
    setAttempt(attempt + 1)
  }

  return (
    <section aria-labelledby="posts-heading" className="mx-auto max-w-3xl space-y-4 pb-4">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-divider bg-accent p-4 sm:px-6">
        <h1 id="posts-heading" className="page-heading">Posts</h1>
        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Search posts</span>
          <input
            type="search"
            className="field search-field"
            placeholder="Search posts…"
            value={search}
            onChange={(event) => changeSearch(event.target.value)}
          />
          <SearchIcon aria-hidden="true" className="search-icon" />
        </label>
      </header>

      <div aria-busy={loading} className="space-y-4">
        {posts.map((post) => <PostCard key={post.id} post={post} author={authors[post.userId]} onOpen={() => setSelectedPost(post)} />)}
        {loading && <PostFeedSkeleton count={posts.length ? 2 : 3} />}
      </div>
      {loading && <p role="status" className="sr-only">{posts.length ? 'Loading more posts…' : 'Loading posts…'}</p>}

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-divider bg-accent p-4 text-body-sm">
          <p role="alert">{error}</p>
          <button type="button" className="button button-outline" onClick={retry}>Retry</button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <p className="rounded-xl border border-divider bg-accent p-6 text-center text-body-sm text-text-muted">No posts found.</p>
      )}

      {hasMore && !loading && !error && (
        <div ref={loadMoreTarget} className="flex justify-center py-2">
          <button type="button" className="button button-outline" onClick={loadMore}>Load more</button>
        </div>
      )}

      {!!posts.length && !hasMore && !loading && !error && (
        <p className="text-center text-caption text-accent-muted">You’re all caught up.</p>
      )}

      {selectedPost && (
        <Modal title={selectedPost.title} wide onClose={() => setSelectedPost(null)}>
          <PostDetail key={selectedPost.id} post={selectedPost} author={authors[selectedPost.userId]} />
        </Modal>
      )}
    </section>
  )
}
