require 'active_support/concern'

# One photo of the Instagram section. Its position in the list is its order. The URLs are shared by all locales, the
# alt text is kept per locale.
module InstagramSectionTileConcern
  extend ActiveSupport::Concern

  included do
    field :image_url, type: String
    field :post_url, type: String
    field :alt, type: String, localize: true, fallbacks: false

    # no `javascript:` links: only http(s) reaches the page; the post URL may be blank
    validates :image_url, format: { with: %r{\Ahttps?://\S+\z}i }, allow_blank: true
    validates :post_url, format: { with: %r{\Ahttps?://\S+\z}i }, allow_blank: true
  end
end
