import type { ProductInfo } from '../../types'
import { adminApi } from '../index'

export type ProductInfoInput = Required<{ [K in keyof ProductInfo]: string }>

// the site-wide texts of the product page, in the current locale
export const productInfoApi = {
  get: () => adminApi.get<ProductInfo>('/product_info'),
  update: (product_info: ProductInfoInput) => adminApi.put<ProductInfo>('/product_info', { product_info }),
}
