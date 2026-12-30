class Admin::ProductInfoController < SecuredController
  before_action :set_product_info

  # GET /admin/product_info
  def show
    render json: @product_info
  end

  # PATCH/PUT /admin/product_info
  def update
    if @product_info.update(product_info_params)
      render json: @product_info, status: :ok
    else
      render json: @product_info.errors, status: :unprocessable_entity
    end
  end

  private

    def set_product_info
      @product_info = Admin::ProductInfo.first_or_create
    end

    def product_info_params
      params.require(:product_info).permit(*ProductInfoConcern::FIELDS)
    end
end
