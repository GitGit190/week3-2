import type { Review } from '@/type/product'
import { useFormatters } from '@/i18n/formatters'
import RatingStars from './RatingStars'

export default function ReviewCard({ review }: { review: Review }) {
  const { formatDate } = useFormatters()
  return (
    <article className="bordered-card">
      <div className="card-header-row">
        <div className="min-w-0">
          <h4 className="text-body-sm font-semibold">{review.reviewerName}</h4>
          <p className="break-words text-caption text-text-muted">{review.reviewerEmail}</p>
        </div>
        <time dateTime={review.date} className="muted-caption">{formatDate(review.date)}</time>
      </div>
      <div className="mt-2"><RatingStars rating={review.rating} /></div>
      <p className="mt-1 text-body-sm">{review.comment}</p>
    </article>
  )
}
