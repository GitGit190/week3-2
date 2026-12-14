export interface Dimension {
  width: number
  height: number
  depth: number
}

export type Rating = number

export interface Review {
  rating: Rating
  comment: string
  date: string
  reviewerName: string
  reviewerEmail: string
}

export interface ProductMeta {
  createdAt: string
  updatedAt: string
  barcode: string
  qrCode: string
}

export interface Product {
  id: number
  title: string
  description: string
  category: string
  price: number
  discountPercentage: number
  rating: Rating
  stock: number
  tags: string[]
  brand?: string
  sku: string
  weight: number
  dimensions: Dimension
  warrantyInformation: string
  shippingInformation: string
  availabilityStatus: string
  reviews: Review[]
  returnPolicy: string
  minimumOrderQuantity: number
  meta: ProductMeta
  images: string[]
  thumbnail: string
}

export interface ProductsResponse<T = Product> {
  products: T[]
  total: number
  skip: number
  limit: number
}

export interface DeleteProductResponse extends Product {
  isDeleted: boolean
  deletedOn: string
}

export type ProductInput = Pick<Product, 'title' | 'description' | 'category' | 'price' | 'stock'>

// Simulated additions and previously saved browser records can omit catalog metadata.
export type ProductRecord = ProductInput & Pick<Product, 'id'> &
  Partial<Omit<Product, keyof ProductInput | 'id' | 'meta'>> & {
    meta?: Pick<ProductMeta, 'createdAt' | 'updatedAt'> & Partial<Pick<ProductMeta, 'barcode' | 'qrCode'>>
  }

export interface ProductChanges {
  added: ProductRecord[]
  updated: Record<number, ProductRecord>
  removed: number[]
}
