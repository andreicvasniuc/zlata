class StepsSection
  include Mongoid::Document
  include StepsSectionConcern

  embeds_many :steps, class_name: 'StepsSectionStep', inverse_of: :steps_section
end
