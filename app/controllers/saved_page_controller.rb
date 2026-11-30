class SavedPageController < ApplicationController
  # GET /api/saved_page/show
  def show
    render json: { saved_page: SavedPage.first_or_initialize }
  end
end
