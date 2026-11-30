require 'active_support/concern'

# The text of the Saved page. There is only ever one document: `intro` is the paragraph under the heading and is
# hidden while it is empty.
module SavedPageConcern
  extend ActiveSupport::Concern

  FIELDS = %i[intro].freeze

  included do
    store_in collection: 'saved_pages'

    FIELDS.each { |name| field name, type: String, localize: true, fallbacks: false }
  end
end
