import StarIcon from '../assets/star.svg?react'
import type { Rating } from '../type/product'

const stars = [0, 1, 2, 3, 4]

export default function RatingStars({ rating }: { rating: Rating }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex shrink-0 items-center gap-0.5 text-brand">
      {stars.map((star) => (
        <span key={star} aria-hidden="true" className="relative block size-3.5">
          <StarIcon className="size-3.5 text-accent-muted" focusable="false" />
          <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${Math.min(1, Math.max(0, rating - star)) * 100}%` }}>
            <StarIcon className="size-3.5 max-w-none" focusable="false" />
          </span>
        </span>
      ))}
    </span>
  )
}
