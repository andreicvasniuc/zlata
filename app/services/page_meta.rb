# Resolves a public URL path to the meta data of the HTML shell: title, description, Open Graph image, canonical URL,
# hreflang alternates, the price of a product (Open Graph), the schema.org JSON-LD blocks and the HTTP status (404 for an
# unknown or unpublished collection/product).
# It also loads the records behind the content that Rails renders inside the shell (`content`, see app/views/home/content).
#
# Titles and descriptions come from the templates of config/locales/seo.*.yml; a collection or product with its own
# `seo_title` / `seo_description` uses those instead. The app builds the same titles (client/src/app/composables/useSeoTitles.ts).
#
# Paths: `/(:locale)`, `/collections`, `/accessories`, `/contacts`, `/privacy`, `/:collection`, `/:collection/:product`.
# A collection or product page reads one collection (the product page also the colors and sizes); the home page the
# slider and the top products; the list pages the collections; the contacts page the contact groups.
class PageMeta
  LOCALES = %w[en ua ru ro].freeze
  DEFAULT_LOCALE = "ua".freeze
  SECTIONS = %w[collections accessories contacts privacy saved].freeze
  # section => text of its breadcrumb (config/locales/shell.*.yml); the saved list has none, it is not indexed
  SECTION_CRUMBS = { "collections" => "all_collections", "accessories" => "all_accessories", "contacts" => "contacts",
                     "privacy" => "privacy_policy" }.freeze
  # the saved list is private to a browser: no point in indexing it
  NOINDEX_SECTIONS = %w[saved].freeze
  DESCRIPTION_LENGTH = 200
  # `ua` is the code of URLs, the API and the database; search engines and browsers need the ISO 639-1 code `uk`.
  HTML_LANGS = { "en" => "en", "ua" => "uk", "ru" => "ru", "ro" => "ro" }.freeze
  OG_LOCALES = { "en" => "en_US", "ua" => "uk_UA", "ru" => "ru_RU", "ro" => "ro_RO" }.freeze
  X_DEFAULT_LOCALE = "en".freeze
  SCHEMA_ORG = "https://schema.org".freeze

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

  # `path` is the request path without any preview prefix; `base_url` is e.g. "https://zlata-weddingfashion.com";
  # `logo_path` is the path of the logo file on the site, for the organization data.
  def initialize(path, base_url:, logo_path: nil)
    @base_url = base_url
    @logo_path = logo_path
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

    attr_reader :base_url, :segments, :logo_path

    def locale
      (@locale || DEFAULT_LOCALE).to_sym
    end

    def site_name
      I18n.t("seo.site_name")
    end

    def template(key, **values)
      I18n.t("seo.templates.#{key}", **values)
    end

    # { title:, description:, image:, content:, breadcrumb: } for a known page, nil for an unknown one
    def resolve
      case segments
      in [] then home_page
      in [ section ] if SECTIONS.include?(section) then section_page(section)
      in [ collection_slug ] then collection_page(collection_slug)
      in [ collection_slug, product_slug ] then product_page(collection_slug, product_slug)
      else nil
      end
    end

    def home_page
      { title: template("home_title"), description: template("home_description"), content: home_content, json_ld: home_json_ld }
    end

    def section_page(section)
      page = if %w[collections accessories contacts].include?(section)
        { title: template("#{section}_title"), description: template("#{section}_description") }
      else
        title = I18n.t("seo.#{section}")
        { title: "#{title} | #{site_name}", description: "#{site_name}: #{title}" }
      end
      crumb = SECTION_CRUMBS[section]
      page.merge(robots: ("noindex" if NOINDEX_SECTIONS.include?(section)), content: section_content(section),
                 breadcrumb: (crumb ? [ [ I18n.t("shell.#{crumb}"), section ] ] : nil))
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

      key = collection.has_accessories ? "accessory_collection" : "collection"
      { title: plain(collection.seo_title).presence || template("#{key}_title", name: collection.name),
        description: plain(collection.seo_description).presence ||
                     describe(collection.description, template("#{key}_description", name: collection.name)),
        image: collection.image&.url, content: { kind: :collection, collection: collection },
        breadcrumb: collection_crumbs(collection) }
    end

    def product_page(collection_slug, product_slug)
      collection = find_collection(collection_slug)
      product = collection&.products&.to_a&.find { |item| item.published && item._slugs.include?(product_slug) }
      return unless product

      images = product.images.to_a
      cover = images.find(&:is_cover) || images.first
      key = collection.has_accessories ? "accessory" : "product"
      values = { name: product.name, collection: collection.name }
      page = { title: plain(product.seo_title).presence || template("#{key}_title", **values),
               description: plain(product.seo_description).presence || describe(product.description, template("#{key}_description", **values)),
               image: cover&.url,
               content: { kind: :product, collection: collection, product: product,
                          colors: chosen(Color, product.color_ids), sizes: chosen(Size, product.size_ids) },
               breadcrumb: collection_crumbs(collection) + [ [ product.name, "#{collection.slug}/#{product.slug}" ] ] }
      page.merge!(price: product.price, currency: product.currency, json_ld: product_json_ld(product, page)) if product.price
      page
    end

    # the visible breadcrumb of a collection page: its list, then the collection
    def collection_crumbs(collection)
      list = collection.has_accessories ? "accessories" : "collections"
      [ [ I18n.t("shell.all_#{list}"), list ], [ collection.name, collection.slug ] ]
    end

    # schema.org Product with an AggregateOffer: the price is a "from" price. Google requires an offer, a review or a
    # rating for a Product, so only a priced item gets one.
    def product_json_ld(product, page)
      {
        "@context" => SCHEMA_ORG,
        "@type" => "Product",
        "name" => product.name,
        "description" => page[:description],
        "image" => page[:image],
        "url" => canonical_url,
        "offers" => { "@type" => "AggregateOffer", "lowPrice" => product.price, "priceCurrency" => product.currency }
      }.compact
    end

    # the company and the site, on the home page
    def home_json_ld
      [
        { "@context" => SCHEMA_ORG, "@type" => "Organization", "name" => site_name, "url" => canonical_url,
          "logo" => (logo_path ? "#{base_url}#{logo_path}" : nil), "sameAs" => social_profile_urls }.compact_blank,
        { "@context" => SCHEMA_ORG, "@type" => "WebSite", "name" => site_name, "url" => canonical_url,
          "inLanguage" => HTML_LANGS.fetch(locale.to_s) }
      ]
    end

    def social_profile_urls
      SocialNetworking.published_social_networkings.map { |network| network.url.to_s.strip }.select { |url| url.match?(%r{\Ahttps?://}i) }
    end

    # [[name, path]]: the home page and then the crumbs of the page, the last being the page itself
    def breadcrumb_json_ld(crumbs)
      return unless crumbs

      items = [ [ I18n.t("shell.home"), nil ] ] + crumbs
      { "@context" => SCHEMA_ORG, "@type" => "BreadcrumbList",
        "itemListElement" => items.each_with_index.map do |(name, path), index|
          { "@type" => "ListItem", "position" => index + 1, "name" => name, "item" => self.class.url(base_url, locale, path) }
        end }
    end

    def find_collection(slug)
      Collection.published.where(_slugs: slug)
                .only(:name, :description, :seo_title, :seo_description, :_slugs, :image, :products, :has_accessories).first
    end

    # the colors or sizes of a product, by the ids it stores (strings or ObjectIds)
    def chosen(model, ids)
      wanted = Array(ids).map(&:to_s)
      wanted.empty? ? [] : model.all.select { |record| wanted.include?(record.id.to_s) }
    end

    # plain text of an HTML snippet; `strip_tags` escapes "&" and "<", which the view escapes once more
    def plain(text)
      CGI.unescapeHTML(ActionController::Base.helpers.strip_tags(text.to_s)).squish
    end

    def describe(text, fallback)
      text = plain(text)
      text = fallback if text.blank?
      text.truncate(DESCRIPTION_LENGTH, separator: " ")
    end

    def found(page)
      json_ld = [ page[:json_ld], breadcrumb_json_ld(page[:breadcrumb]) ].compact.flatten
      Result.new(status: :ok, locale: locale, html_lang: HTML_LANGS.fetch(locale.to_s), og_locale: OG_LOCALES.fetch(locale.to_s),
                 title: page[:title], description: page[:description], image: page[:image],
                 canonical: canonical_url, alternates: self.class.alternates(base_url, path), robots: page[:robots],
                 price: page[:price], currency: page[:currency], json_ld: json_ld, content: page[:content])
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
