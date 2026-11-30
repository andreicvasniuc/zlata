class ProductInfoController < ApplicationController
  # GET /api/product_info/show
  def show
    render json: { product_info: ProductInfo.first_or_initialize }
  end
end
