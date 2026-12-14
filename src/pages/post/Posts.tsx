import { useTranslation } from 'react-i18next'
import './post.css'
import { useEffect, useRef, useState } from 'react'
import SearchIcon from '@/assets/search.svg?react'
import { useGetPostsInfiniteQuery } from '@/services/postsApi'
import Modal from '@/components/Modal'
import Input from '@/components/Input'
import PostCard from '@/components/PostCard'
import PostDetail from '@/components/PostDetail'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { readPosts, selectPostSearch, selectPosts } from '@/store/slices/postsSlice'
import { readComments, selectCommentPostId } from '@/store/slices/commentsSlice'
import { useVirtualWindowList } from '@/useVirtualWindowList'
import PostFeedSkeleton from './PostFeedSkeleton'

export default function Posts() {
  const { t } = useTranslation(['posts', 'common'])
  const layoutRef = useRef<HTMLElement>(null)
  const loadMoreTarget = useRef<HTMLDivElement>(null)
  const dispatch = useAppDispatch()
  const debouncedSearch = useAppSelector(selectPostSearch)
  const [search, setSearch] = useState(debouncedSearch)
  const query = search.trim()
  const waiting = query !== debouncedSearch

  useEffect(() => {
    if (!waiting) return
    const timer = window.setTimeout(() => dispatch(readPosts(query)), query ? 200 : 0)
    return () => window.clearTimeout(timer)
  }, [dispatch, query, waiting])

  useEffect(() => () => {
    dispatch(readComments(null))
    dispatch(readPosts(''))
  }, [dispatch])

  const {
    hasNextPage: hasMore, fetchNextPage: loadMore, refetch,
    isFetching, isError, isFetchNextPageError,
  } = useGetPostsInfiniteQuery(debouncedSearch, { skip: waiting })
  const feed = useAppSelector(selectPosts)
  const posts = waiting ? [] : feed
  const loading = waiting || isFetching
  const error = isError && !loading
  const selectedPostId = useAppSelector(selectCommentPostId)
  const selectedPost = posts.find(post => post.id === selectedPostId)
  const { listRef, virtualizer, scrollToStartIfPastList } =
    useVirtualWindowList<HTMLDivElement>(posts, 320, layoutRef, 16)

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
    scrollToStartIfPastList()
  }

  function retry() {
    if (isFetchNextPageError) void loadMore()
    else void refetch()
  }

  return (
    <section ref={layoutRef} aria-labelledby="posts-heading" className="mx-auto max-w-3xl space-y-4 pb-4">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-divider bg-accent p-4 sm:px-6">
        <h1 id="posts-heading" className="page-heading">{t('feed.title')}</h1>
        <label className="relative block w-full sm:w-64">
          <span className="sr-only">{t('feed.search')}</span>
          <Input
            type="search"
            className="search-field"
            placeholder={t('feed.searchPlaceholder')}
            value={search}
            onChange={(event) => changeSearch(event.target.value)}
          />
          <SearchIcon aria-hidden="true" className="search-icon" />
        </label>
      </header>

      <div aria-busy={loading} className="space-y-4">
        <div ref={listRef} className="relative" hidden={!posts.length} style={{ height: virtualizer.getTotalSize() }}>
          {virtualizer.getVirtualItems().map(({ index, key, start }) => {
            const post = posts[index]
            return (
              <div
                key={key}
                data-index={index}
                ref={virtualizer.measureElement}
                className="absolute inset-x-0 top-0"
                style={{ transform: `translateY(${start - virtualizer.options.scrollMargin}px)` }}
              >
                <PostCard post={post} onOpen={() => dispatch(readComments(post.id))} />
              </div>
            )
          })}
        </div>
        {loading && <PostFeedSkeleton count={posts.length ? 2 : 3} />}
      </div>
      {loading && <p role="status" className="sr-only">{posts.length ? t('feed.loadingMore') : t('feed.loading')}</p>}

      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-divider bg-accent p-4 text-body-sm">
          <p role="alert">{t(isFetchNextPageError ? 'errors.loadMore' : 'errors.load')}</p>
          <button type="button" className="button button-outline" onClick={retry}>{t('common:actions.retry')}</button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <p className="rounded-xl border border-divider bg-accent p-6 text-center text-body-sm text-text-muted">{t('feed.empty')}</p>
      )}

      {hasMore && !loading && !error && (
        <div ref={loadMoreTarget} className="flex justify-center py-2">
          <button type="button" className="button button-outline" onClick={() => void loadMore()}>{t('common:actions.loadMore')}</button>
        </div>
      )}

      {!!posts.length && !hasMore && !loading && !error && (
        <p className="text-center text-caption text-accent-muted">{t('feed.end')}</p>
      )}

      {selectedPost && (
        <Modal title={selectedPost.title} wide onClose={() => dispatch(readComments(null))}>
          <PostDetail key={selectedPost.id} post={selectedPost} />
        </Modal>
      )}
    </section>
  )
}
