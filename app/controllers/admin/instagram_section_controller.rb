class Admin::InstagramSectionController < SecuredController
  before_action :set_instagram_section

  # GET /admin/instagram_section
  def show
    render json: @instagram_section
  end

  # PATCH/PUT /admin/instagram_section
  # The whole section is saved at once. Without `tiles` in the body the tiles are left alone. A tile with an invalid URL
  # is a 422 and nothing is saved.
  def update
    permitted = instagram_section_params

    if permitted.key?(:tiles) && !@instagram_section.assign_tiles(permitted[:tiles])
      return render json: @instagram_section.errors, status: :unprocessable_entity
    end

    if @instagram_section.update(permitted.except(:tiles))
      render json: @instagram_section.reload, status: :ok
    else
      render json: @instagram_section.errors, status: :unprocessable_entity
    end
  end

  private

    def set_instagram_section
      @instagram_section = Admin::InstagramSection.first_or_create
    end

    def instagram_section_params
      params.require(:instagram_section).permit(:heading, :link_label, :published, tiles: [ :id, :image_url, :post_url, :alt ])
    end
end
