import { formatPrice } from '../formatPrice'
import type { ProductRecord } from '../type/product'
import RatingStars from './RatingStars'
import ReviewCard from './ReviewCard'

const dateFormat = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' })

export default function ProductDetail({ product }: { product: ProductRecord }) {
  const { dimensions, meta, reviews = [] } = product
  const images = product.images?.length ? product.images : product.thumbnail ? [product.thumbnail] : []
  const details = [
    ['Product ID', product.id > 0 ? product.id : undefined],
    ['Category', product.category.replaceAll('-', ' ')],
    ['Brand', product.brand],
    ['Price', formatPrice(product.price)],
    ['Discount', product.discountPercentage == null ? undefined : `${product.discountPercentage}%`],
    ['In stock', product.stock],
    ['Availability', product.availabilityStatus],
    ['SKU', product.sku],
    ['Weight', product.weight],
    ['Dimensions (W × H × D)', dimensions && `${dimensions.width} × ${dimensions.height} × ${dimensions.depth}`],
    ['Minimum order quantity', product.minimumOrderQuantity],
    ['Warranty', product.warrantyInformation],
    ['Shipping', product.shippingInformation],
    ['Return policy', product.returnPolicy],
    ['Barcode', meta?.barcode],
    ['Created', meta && dateFormat.format(new Date(meta.createdAt))],
    ['Last modified', meta && dateFormat.format(new Date(meta.updatedAt))],
  ]

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h3 className="detail-heading">{product.title}</h3>
        {product.rating != null && (
          <div className="flex items-center gap-2 text-body-sm">
            <RatingStars rating={product.rating} />
            <span aria-hidden="true">{product.rating}</span>
          </div>
        )}
        {product.description && <p className="text-body-sm">{product.description}</p>}
        {!!product.tags?.length && (
          <ul aria-label="Tags" className="flex flex-wrap gap-2">
            {product.tags.map((tag) => <li key={tag} className="rounded-full border border-divider px-2.5 py-1 text-caption">{tag}</li>)}
          </ul>
        )}
      </div>

      {images.length > 0 && (
        <ul aria-label="Product images" className="flex gap-3 overflow-x-auto pb-1">
          {images.map((image, index) => (
            <li key={image} className="shrink-0">
              <a href={image} target="_blank" rel="noreferrer" aria-label={`Open product image ${index + 1}`}>
                <img src={image} alt={`${product.title} image ${index + 1}`} loading="lazy" className="size-28 rounded-lg bg-surface-soft object-contain" />
              </a>
            </li>
          ))}
        </ul>
      )}

      <section aria-labelledby="product-specifications">
        <h4 id="product-specifications" className="product-detail-title">Specifications</h4>
        <dl className="grid grid-cols-2 gap-4 rounded-lg border border-divider p-4 text-body-sm sm:grid-cols-3">
          {details.filter(([, value]) => value !== undefined && value !== '').map(([label, value]) => (
            <div key={label}>
              <dt className="text-text-muted">{label}</dt>
              <dd className="mt-1 break-words font-medium">{value}</dd>
            </div>
          ))}
          {meta?.qrCode && (
            <div>
              <dt className="text-text-muted">QR code</dt>
              <dd className="mt-1"><a href={meta.qrCode} target="_blank" rel="noreferrer" className="underline">Open QR code</a></dd>
            </div>
          )}
        </dl>
      </section>

      <section aria-labelledby="product-reviews">
        <h4 id="product-reviews" className="product-detail-title">Reviews ({reviews.length})</h4>
        {reviews.length ? (
          <ul className="space-y-3">
            {reviews.map((review, index) => <li key={`${review.reviewerEmail}-${review.date}-${index}`}><ReviewCard review={review} /></li>)}
          </ul>
        ) : <p className="muted-body-text">No reviews yet.</p>}
      </section>
    </div>
  )
}
