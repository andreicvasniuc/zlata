class Admin::SavedPageController < SecuredController
  before_action :set_saved_page

  # GET /admin/saved_page
  def show
    render json: @saved_page
  end

  # PATCH/PUT /admin/saved_page
  def update
    if @saved_page.update(saved_page_params)
      render json: @saved_page, status: :ok
    else
      render json: @saved_page.errors, status: :unprocessable_entity
    end
  end

  private

    def set_saved_page
      @saved_page = Admin::SavedPage.first_or_create
    end

    def saved_page_params
      params.require(:saved_page).permit(*SavedPageConcern::FIELDS)
    end
end
