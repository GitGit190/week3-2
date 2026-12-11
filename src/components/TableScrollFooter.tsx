import { useTranslation } from 'react-i18next'
import type { Ref } from 'react'

interface Props {
  loadMoreTarget: Ref<HTMLDivElement>
  canLoadMore: boolean
  loadMore: () => void
  retry: () => void
  error: string
  loading: boolean
  hasRows: boolean
  loadingMore: string
  loadMoreLabel: string
}

export default function TableScrollFooter({ loadMoreTarget, canLoadMore, loadMore, retry, error, loading, hasRows, loadingMore, loadMoreLabel }: Props) {
  const { t } = useTranslation('common')
  return (
    <>
      {error && (
        <div className="table-error">
          <p role="alert">{error}</p>
          <button type="button" className="button button-outline" onClick={retry}>{t('actions.retry')}</button>
        </div>
      )}
      {loading && hasRows && (
        <p role="status" className="py-4 text-center text-body-sm">
          {loadingMore}
          <span aria-hidden="true" className="table-loading-dots">...</span>
        </p>
      )}
      {canLoadMore && (
        <div ref={loadMoreTarget} className="flex justify-center pt-4">
          <button type="button" className="button button-outline" onClick={loadMore}>{loadMoreLabel}</button>
        </div>
      )}
    </>
  )
}
