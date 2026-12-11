import { useTranslation } from 'react-i18next'
import { useFormatters } from '@/i18n/formatters'
import type { ProductRecord } from '@/type/product'
import RatingStars from './RatingStars'
import ReviewCard from './ReviewCard'

export default function ProductDetail({ product }: { product: ProductRecord }) {
  const { t } = useTranslation(['products', 'common'])
  const { formatDate, formatNumber, formatPercent, formatPrice } = useFormatters()
  const { dimensions, meta, reviews = [] } = product
  const images = product.images?.length ? product.images : product.thumbnail ? [product.thumbnail] : []
  const details = [
    [t('fields.id'), product.id > 0 ? product.id : undefined],
    [t('fields.category'), product.category.replaceAll('-', ' ')],
    [t('fields.brand'), product.brand],
    [t('fields.price'), formatPrice(product.price)],
    [t('fields.discountPercentage'), product.discountPercentage == null ? undefined : formatPercent(product.discountPercentage)],
    [t('fields.stockForm'), product.stock == null ? undefined : formatNumber(product.stock)],
    [t('fields.availabilityStatus'), product.availabilityStatus],
    [t('fields.sku'), product.sku],
    [t('fields.weight'), product.weight == null ? undefined : formatNumber(product.weight)],
    [t('fields.dimensions'), dimensions && t('details.dimensionsValue', { width: formatNumber(dimensions.width), height: formatNumber(dimensions.height), depth: formatNumber(dimensions.depth) })],
    [t('fields.minimumOrderQuantity'), product.minimumOrderQuantity == null ? undefined : formatNumber(product.minimumOrderQuantity)],
    [t('fields.warranty'), product.warrantyInformation],
    [t('fields.shipping'), product.shippingInformation],
    [t('fields.returnPolicy'), product.returnPolicy],
    [t('fields.barcode'), meta?.barcode],
    [t('fields.createdAt'), meta && formatDate(meta.createdAt)],
    [t('fields.updatedAt'), meta && formatDate(meta.updatedAt)],
  ]

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="detail-heading">{product.title}</h3>
        {product.rating != null && (
          <div className="flex items-center gap-2 text-body-sm">
            <RatingStars rating={product.rating} />
            <span aria-hidden="true">{formatNumber(product.rating)}</span>
          </div>
        )}
        {product.description && <p className="text-body-sm">{product.description}</p>}
        {!!product.tags?.length && (
          <ul aria-label={t('common:labels.tags')} className="flex flex-wrap gap-2">
            {product.tags.map((tag) => <li key={tag} className="rounded-full border border-divider px-2.5 py-1 text-caption">{tag}</li>)}
          </ul>
        )}
      </div>

      {images.length > 0 && (
        <ul aria-label={t('details.images')} className="flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <li key={image} className="shrink-0">
              <a href={image} target="_blank" rel="noreferrer" aria-label={t('details.openImage', { number: formatNumber(index + 1) })}>
                <img src={image} alt={t('details.imageAlt', { title: product.title, number: formatNumber(index + 1) })} loading="lazy" className="size-28 rounded-lg bg-surface-soft object-contain" />
              </a>
            </li>
          ))}
        </ul>
      )}

      <section aria-labelledby="product-specifications">
        <h4 id="product-specifications" className="product-detail-title">{t('details.specifications')}</h4>
        <dl className="grid grid-cols-2 gap-4 rounded-lg border border-divider p-4 text-body-sm sm:grid-cols-3">
          {details.filter(([, value]) => value !== undefined && value !== '').map(([label, value]) => (
            <div key={label}>
              <dt className="text-text-muted">{label}</dt>
              <dd className="mt-1 break-words font-medium">{value}</dd>
            </div>
          ))}
          {meta?.qrCode && (
            <div>
              <dt className="text-text-muted">{t('details.qr')}</dt>
              <dd className="mt-1"><a href={meta.qrCode} target="_blank" rel="noreferrer" className="underline">{t('details.openQr')}</a></dd>
            </div>
          )}
        </dl>
      </section>

      <section aria-labelledby="product-reviews">
        <h4 id="product-reviews" className="product-detail-title">{t('reviews.count', { count: reviews.length, total: formatNumber(reviews.length) })}</h4>
        {reviews.length ? (
          <ul className="space-y-3">
            {reviews.map((review, index) => <li key={`${review.reviewerEmail}-${review.date}-${index}`}><ReviewCard review={review} /></li>)}
          </ul>
        ) : <p className="muted-body-text">{t('reviews.empty')}</p>}
      </section>
    </div>
  )
}
