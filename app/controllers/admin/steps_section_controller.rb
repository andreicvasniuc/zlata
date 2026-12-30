class Admin::StepsSectionController < SecuredController
  before_action :set_steps_section

  # GET /admin/steps_section
  def show
    render json: @steps_section
  end

  # PATCH/PUT /admin/steps_section
  # The whole section is saved at once. Without `steps` in the body the steps are left alone.
  def update
    permitted = steps_section_params

    if @steps_section.update(permitted.except(:steps))
      @steps_section.assign_steps(permitted[:steps]) if permitted.key?(:steps)
      render json: @steps_section.reload, status: :ok
    else
      render json: @steps_section.errors, status: :unprocessable_entity
    end
  end

  private

    def set_steps_section
      @steps_section = Admin::StepsSection.first_or_create
    end

    def steps_section_params
      params.require(:steps_section).permit(:eyebrow, :heading, :published, steps: [ :id, :title, :text ])
    end
end
