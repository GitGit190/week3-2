import { axiosBaseQuery, baseApi } from './baseApi'
import { tableScrollConfig } from '@/tableScrollConfig'
import type { DeleteProductResponse, Product, ProductInput, ProductRecord, ProductsResponse } from '@/type/product'

interface ProductSource {
  category: string
  modifiedAfter?: string
  modifiedBefore?: string
}

interface ProductPage extends ProductSource {
  skip: number
  limit: number
  sortBy?: string
  order?: string
  select?: string
}

function productRequest({ category, ...params }: ProductPage) {
  const url = category ? '/products/category/' + encodeURIComponent(category) : '/products'
  return { url, params }
}

// This projection has the fields needed to match and order rows without downloading their detail data.
const indexFields = 'id,title,description,category,price,stock,tags,brand,discountPercentage,rating,sku,weight,availabilityStatus,minimumOrderQuantity,meta'

export const productsApi = baseApi.injectEndpoints({
  endpoints: builder => ({
    getProducts: builder.query<ProductsResponse, ProductPage>({
      query: productRequest,
    }),
    getProductDirectory: builder.query<ProductRecord[], ProductSource>({
      async queryFn(source, context) {
        const products: ProductRecord[] = []
        let total: number
        do {
          const config = productRequest({
            ...source, skip: products.length, limit: tableScrollConfig.indexLimit, select: indexFields,
          })
          const result = await axiosBaseQuery<ProductsResponse<ProductRecord>>(config, context)
          if ('error' in result) return result
          const page = result.data
          if (!page.products.length) break
          products.push(...page.products)
          total = page.total
        } while (products.length < total)
        return { data: products }
      },
    }),
    getProductCategories: builder.query<string[], void>({
      query: () => ({ url: '/products/category-list' }),
    }),
    getProductOptions: builder.query<Pick<Product, 'id' | 'title'>[], void>({
      query: () => ({ url: '/products', params: { limit: 0, select: 'id,title', sortBy: 'title' } }),
      transformResponse: (response: ProductsResponse<Pick<Product, 'id' | 'title'>>) => response.products,
    }),
    addProduct: builder.mutation<ProductRecord, ProductInput>({
      query: data => ({ url: '/products/add', method: 'POST', data }),
    }),
    updateProduct: builder.mutation<Partial<Product>, { id: number; input: ProductInput }>({
      query: ({ id, input }) => ({ url: '/products/' + id, method: 'PATCH', data: input }),
    }),
    deleteProduct: builder.mutation<DeleteProductResponse, number>({
      query: id => ({ url: '/products/' + id, method: 'DELETE' }),
    }),
  }),
})

export const {
  useLazyGetProductsQuery, useLazyGetProductDirectoryQuery, useGetProductCategoriesQuery,
  useGetProductOptionsQuery, useAddProductMutation, useUpdateProductMutation, useDeleteProductMutation,
} = productsApi
