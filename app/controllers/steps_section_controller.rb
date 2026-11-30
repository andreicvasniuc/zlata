class StepsSectionController < ApplicationController
  # GET /api/steps_section/show
  # `null` while the section is unpublished or does not exist yet, so unpublished texts are never exposed.
  def show
    render json: { steps_section: StepsSection.where(published: true).first }
  end
end
