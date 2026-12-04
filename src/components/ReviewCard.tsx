import type { Review } from '../type/product'
import RatingStars from './RatingStars'

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' })

export default function ReviewCard({ review }: { review: Review }) {
  return (
    <article className="bordered-card">
      <div className="card-header-row">
        <div className="min-w-0">
          <h4 className="text-body-sm font-semibold">{review.reviewerName}</h4>
          <p className="break-words text-caption text-text-muted">{review.reviewerEmail}</p>
        </div>
        <time dateTime={review.date} className="muted-caption">{dateFormat.format(new Date(review.date))}</time>
      </div>
      <div className="mt-2"><RatingStars rating={review.rating} /></div>
      <p className="mt-1 text-body-sm">{review.comment}</p>
    </article>
  )
}
