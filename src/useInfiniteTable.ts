import { useEffect, useRef, useState } from 'react'
import { apiError } from './axios/axios'
import { tableScrollConfig } from './tableScrollConfig'

type FetchBatch<Row> = (
  skip: number,
  limit: number,
  signal: AbortSignal,
) => Promise<{ rows: Row[]; total: number }>

export function useInfiniteTable<Row extends { id: number }>(
  fetchBatch: FetchBatch<Row>,
  { initialLimit, batchLimit }: { initialLimit: number; batchLimit: number },
  { searching, paused, errorMessage }: { searching: boolean; paused: boolean; errorMessage: string },
) {
  const loadMoreTarget = useRef<HTMLDivElement>(null)
  const pendingRequest = useRef<AbortController | null>(null)
  const [rows, setRows] = useState<Row[]>([])
  const [skip, setSkip] = useState(0)
  const [nextSkip, setNextSkip] = useState<number | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    pendingRequest.current = controller

    async function load() {
      try {
        const { rows: batch, total } = await fetchBatch(skip, skip === 0 ? initialLimit : batchLimit, signal)
        if (signal.aborted) return

        setRows(current => {
          const previous = skip === 0 ? [] : current
          const byId = new Map(previous.map(row => [row.id, row]))
          for (const row of batch) byId.set(row.id, row)
          return [...byId.values()]
        })
        const end = skip + batch.length
        setNextSkip(batch.length > 0 && end < total ? end : null)
      } catch (error) {
        if (!signal.aborted) setError(apiError(error, errorMessage))
      } finally {
        if (!signal.aborted) setLoading(false)
      }
    }

    const timer = window.setTimeout(load, searching && skip === 0 ? tableScrollConfig.searchDelay : 0)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [attempt, batchLimit, errorMessage, fetchBatch, initialLimit, searching, skip])

  const canLoadMore = !paused && !loading && !error && nextSkip !== null

  useEffect(() => {
    const target = loadMoreTarget.current
    if (!target || !canLoadMore || nextSkip === null || typeof IntersectionObserver === 'undefined') return

    const signal = pendingRequest.current?.signal
    let observing = true
    const observer = new IntersectionObserver(entries => {
      if (!observing || signal?.aborted || !entries.some(entry => entry.isIntersecting)) return
      observing = false
      observer.disconnect()
      setLoading(true)
      setSkip(nextSkip)
    }, { rootMargin: `0px 0px ${tableScrollConfig.preloadDistance}px 0px` })
    observer.observe(target)

    return () => {
      observing = false
      observer.disconnect()
    }
  }, [canLoadMore, nextSkip])

  function loadMore() {
    if (!canLoadMore || nextSkip === null) return
    setLoading(true)
    setSkip(nextSkip)
  }

  function retry() {
    setLoading(true)
    setError('')
    setAttempt(current => current + 1)
  }

  function reset() {
    pendingRequest.current?.abort()
    setRows([])
    setSkip(0)
    setNextSkip(null)
    retry()
  }

  return { rows, loading, error, canLoadMore, loadMoreTarget, loadMore, retry, reset }
}
