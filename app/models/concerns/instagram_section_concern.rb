require 'active_support/concern'

# The Instagram section of the home page ("Follow us on Instagram"). There is only ever one document. The tiles, their
# order, the URLs and `published` are shared by all locales, the texts are kept per locale.
module InstagramSectionConcern
  extend ActiveSupport::Concern

  included do
    store_in collection: 'instagram_sections'

    field :heading, type: String, localize: true, fallbacks: false
    field :link_label, type: String, localize: true, fallbacks: false
    field :published, type: Mongoid::Boolean
  end
end
