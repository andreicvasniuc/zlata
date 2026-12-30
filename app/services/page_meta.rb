# Resolves a public URL path to the meta data of the HTML shell: title, description, Open Graph image, canonical URL,
# hreflang alternates, the price of a product (Open Graph and schema.org JSON-LD) and the HTTP status (404 for an unknown or unpublished collection/product).
# It also loads the records behind the content that Rails renders inside the shell (`content`, see app/views/home/content).
#
# Paths: `/(:locale)`, `/collections`, `/accessories`, `/contacts`, `/privacy`, `/:collection`, `/:collection/:product`.
# A collection or product page reads one collection (the product page also the colors and sizes); the home page the
# slider and the top products; the list pages the collections; the contacts page the contact groups.
class PageMeta
  LOCALES = %w[en ua ru ro].freeze
  DEFAULT_LOCALE = "ua".freeze
  SECTIONS = { "collections" => "all_collections", "accessories" => "all_accessories", "contacts" => "contacts",
               "privacy" => "privacy", "saved" => "saved" }.freeze
  # the saved list is private to a browser: no point in indexing it
  NOINDEX_SECTIONS = %w[saved].freeze
  DESCRIPTION_LENGTH = 200
  # `ua` is the code of URLs, the API and the database; search engines and browsers need the ISO 639-1 code `uk`.
  HTML_LANGS = { "en" => "en", "ua" => "uk", "ru" => "ru", "ro" => "ro" }.freeze
  OG_LOCALES = { "en" => "en_US", "ua" => "uk_UA", "ru" => "ru_RU", "ro" => "ro_RO" }.freeze
  X_DEFAULT_LOCALE = "en".freeze

  Result = Struct.new(:status, :locale, :html_lang, :og_locale, :title, :description, :image, :canonical, :alternates, :robots,
                      :price, :currency, :json_ld, :content, keyword_init: true)

  # The default locale (Ukrainian) lives at the unprefixed URL, so that `/` and `/ua` are not two canonical pages.
  def self.url(base_url, code, path = nil)
    prefix = code.to_s == DEFAULT_LOCALE ? nil : code
    "#{base_url}/#{[ prefix, path.presence ].compact.join('/')}"
  end

  # hreflang => URL for a page (`path` without locale, e.g. "queen/diana"): every language and x-default
  def self.alternates(base_url, path)
    LOCALES.to_h { |code| [ HTML_LANGS.fetch(code), url(base_url, code, path) ] }
           .merge("x-default" => url(base_url, X_DEFAULT_LOCALE, path))
  end

  # `path` is the request path without any preview prefix; `base_url` is e.g. "https://zlata-weddingfashion.com".
  def initialize(path, base_url:)
    @base_url = base_url
    segments = path.to_s.split("/").reject(&:blank?)
    @locale = LOCALES.include?(segments.first) ? segments.shift : nil
    @segments = segments
  end

  def call
    I18n.with_locale(locale) do
      page = resolve
      page ? found(page) : not_found
    end
  end

  private

    attr_reader :base_url, :segments

    def locale
      (@locale || DEFAULT_LOCALE).to_sym
    end

    def site_name
      I18n.t("seo.site_name")
    end

    # { title:, description:, image: } for a known page, nil for an unknown one
    def resolve
      case segments
      in [] then { title: site_name, description: site_name, content: home_content }
      in [ section ] if SECTIONS.key?(section) then section_page(section)
      in [ collection_slug ] then collection_page(collection_slug)
      in [ collection_slug, product_slug ] then product_page(collection_slug, product_slug)
      else nil
      end
    end

    def section_page(section)
      title = I18n.t("seo.#{SECTIONS.fetch(section)}")
      { title: "#{title} | #{site_name}", description: "#{site_name}: #{title}",
        robots: ("noindex" if NOINDEX_SECTIONS.include?(section)), content: section_content(section) }
    end

    # The saved list and the privacy policy are drawn by the app alone.
    def section_content(section)
      case section
      when "collections" then { kind: :collection_list, accessories: false, collections: Collection.published_dresses.to_a }
      when "accessories" then { kind: :collection_list, accessories: true, collections: Collection.published_accessories.to_a }
      when "contacts" then { kind: :contacts, groups: ContactGroup.published_contact_groups.to_a }
      end
    end

    def home_content
      { kind: :home, slider: Slider.first_published, products: Product.top_list }
    end

    def collection_page(slug)
      collection = find_collection(slug)
      return unless collection

      { title: "#{collection.name} | #{site_name}", description: describe(collection.description, collection.name),
        image: collection.image&.url, content: { kind: :collection, collection: collection } }
    end

    def product_page(collection_slug, product_slug)
      collection = find_collection(collection_slug)
      product = collection&.products&.to_a&.find { |item| item.published && item._slugs.include?(product_slug) }
      return unless product

      images = product.images.to_a
      cover = images.find(&:is_cover) || images.first
      page = { title: "#{product.name} | #{site_name}", description: describe(product.description, product.name), image: cover&.url,
               content: { kind: :product, collection: collection, product: product,
                          colors: chosen(Color, product.color_ids), sizes: chosen(Size, product.size_ids) } }
      page.merge!(price: product.price, currency: product.currency, json_ld: product_json_ld(product, page)) if product.price
      page
    end

    # schema.org Product with an AggregateOffer: the price is a "from" price
    def product_json_ld(product, page)
      {
        "@context" => "https://schema.org",
        "@type" => "Product",
        "name" => product.name,
        "description" => page[:description],
        "image" => page[:image],
        "url" => canonical_url,
        "offers" => { "@type" => "AggregateOffer", "lowPrice" => product.price, "priceCurrency" => product.currency }
      }.compact
    end

    def find_collection(slug)
      Collection.published.where(_slugs: slug).only(:name, :description, :_slugs, :image, :products, :has_accessories).first
    end

    # the colors or sizes of a product, by the ids it stores (strings or ObjectIds)
    def chosen(model, ids)
      wanted = Array(ids).map(&:to_s)
      wanted.empty? ? [] : model.all.select { |record| wanted.include?(record.id.to_s) }
    end

    def describe(text, fallback)
      text = ActionController::Base.helpers.strip_tags(text.to_s).squish
      text = fallback if text.blank?
      text.truncate(DESCRIPTION_LENGTH, separator: " ")
    end

    def found(page)
      Result.new(status: :ok, locale: locale, html_lang: HTML_LANGS.fetch(locale.to_s), og_locale: OG_LOCALES.fetch(locale.to_s),
                 title: page[:title], description: page[:description], image: page[:image],
                 canonical: canonical_url, alternates: self.class.alternates(base_url, path), robots: page[:robots],
                 price: page[:price], currency: page[:currency], json_ld: page[:json_ld], content: page[:content])
    end

    def not_found
      Result.new(status: :not_found, locale: locale, html_lang: HTML_LANGS.fetch(locale.to_s), og_locale: nil,
                 title: "#{I18n.t('seo.not_found')} | #{site_name}", description: nil, image: nil, canonical: nil,
                 alternates: {}, robots: "noindex")
    end

    def path
      segments.join("/")
    end

    def canonical_url
      self.class.url(base_url, locale, path)
    end
end
