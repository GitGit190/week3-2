import { useTranslation } from 'react-i18next'
import { useFormatters } from '@/i18n/formatters'
import StarIcon from '@/assets/star.svg?react'
import type { Rating } from '@/type/product'

const stars = [0, 1, 2, 3, 4]

export default function RatingStars({ rating }: { rating: Rating }) {
  const { t } = useTranslation('common')
  const { formatNumber } = useFormatters()
  return (
    <span role="img" aria-label={t('labels.rating', { rating: formatNumber(rating), max: formatNumber(5) })} className="inline-flex shrink-0 items-center gap-0.5 text-brand-muted">
      {stars.map((star) => (
        <span key={star} aria-hidden="true" className="relative block size-3.5">
          <StarIcon className="size-3.5 opacity-20" focusable="false" />
          <span className="absolute inset-y-0 inset-s-0 overflow-hidden" style={{ width: `${Math.min(1, Math.max(0, rating - star)) * 100}%` }}>
            <StarIcon className="absolute inset-s-0 size-3.5 max-w-none" focusable="false" />
          </span>
        </span>
      ))}
    </span>
  )
}
