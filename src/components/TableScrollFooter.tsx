import type { Ref } from 'react'

interface Props {
  loadMoreTarget: Ref<HTMLDivElement>
  canLoadMore: boolean
  loadMore: () => void
  retry: () => void
  error: string
  loading: boolean
  hasRows: boolean
  label: string
  animateLoadingDots?: boolean
}

export default function TableScrollFooter({ loadMoreTarget, canLoadMore, loadMore, retry, error, loading, hasRows, label, animateLoadingDots = false }: Props) {
  return (
    <>
      {error && (
        <div className="table-error">
          <p role="alert">{error}</p>
          <button type="button" className="button button-outline" onClick={retry}>Retry</button>
        </div>
      )}
      {loading && hasRows && (
        <p role="status" className="py-4 text-center text-body-sm">
          Loading more {label}{animateLoadingDots
            ? <span aria-hidden="true" className="table-loading-dots">...</span>
            : '…'}
        </p>
      )}
      {canLoadMore && (
        <div ref={loadMoreTarget} className="flex justify-center pt-4">
          <button type="button" className="button button-outline" onClick={loadMore}>Load more {label}</button>
        </div>
      )}
    </>
  )
}
