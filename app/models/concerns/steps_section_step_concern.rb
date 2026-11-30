require 'active_support/concern'

# One step of the steps section. Its number comes from its position in the list.
module StepsSectionStepConcern
  extend ActiveSupport::Concern

  included do
    field :title, type: String, localize: true, fallbacks: false
    field :text, type: String, localize: true, fallbacks: false
  end
end
