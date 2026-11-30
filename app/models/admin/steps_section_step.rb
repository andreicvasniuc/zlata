class Admin::StepsSectionStep
  include Mongoid::Document
  include StepsSectionStepConcern

  embedded_in :steps_section, class_name: 'Admin::StepsSection', inverse_of: :steps
end
