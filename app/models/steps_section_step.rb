class StepsSectionStep
  include Mongoid::Document
  include StepsSectionStepConcern

  embedded_in :steps_section, class_name: 'StepsSection', inverse_of: :steps
end
