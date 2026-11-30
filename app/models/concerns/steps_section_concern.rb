require 'active_support/concern'

# The steps section of the home page ("How it works"). There is only ever one document. The structure (which steps exist, their
# order, `published`) is shared by all locales, the texts are kept per locale.
module StepsSectionConcern
  extend ActiveSupport::Concern

  included do
    store_in collection: 'steps_sections'

    field :eyebrow, type: String, localize: true, fallbacks: false
    field :heading, type: String, localize: true, fallbacks: false
    field :published, type: Mongoid::Boolean
  end
end
