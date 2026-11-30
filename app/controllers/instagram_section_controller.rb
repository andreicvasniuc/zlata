class InstagramSectionController < ApplicationController
  # GET /api/instagram_section/show
  # `null` while the section is unpublished or does not exist yet, so unpublished texts are never exposed.
  def show
    render json: { instagram_section: InstagramSection.where(published: true).first }
  end
end
