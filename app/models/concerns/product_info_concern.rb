require 'active_support/concern'

# The site-wide texts of the product page. There is only ever one document: `details_text` is shown in
# "Details & Fabric" for a product that has no text of its own, `delivery_text` is the only source of
# "Delivery & Payment".
module ProductInfoConcern
  extend ActiveSupport::Concern

  FIELDS = %i[details_text delivery_text].freeze

  included do
    store_in collection: 'product_infos'

    FIELDS.each { |name| field name, type: String, localize: true, fallbacks: false }
  end
end
