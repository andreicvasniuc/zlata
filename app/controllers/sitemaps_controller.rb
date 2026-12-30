# GET /sitemap.xml: the home page, the static pages, every published collection and product, in every language.
# Each language version is a <url> of its own (Ukrainian at the unprefixed URL, the canonical one), each listing all
# the alternates. Collections and products carry their photos.
class SitemapsController < ApplicationController
  STATIC_PATHS = [ "", "collections", "accessories", "contacts", "privacy" ].freeze
  # Google reads at most 1000 images per <url>
  MAX_IMAGES = 1000
  NAMESPACES = {
    "xmlns" => "http://www.sitemaps.org/schemas/sitemap/0.9",
    "xmlns:xhtml" => "http://www.w3.org/1999/xhtml",
    "xmlns:image" => "http://www.google.com/schemas/sitemap-image/1.1"
  }.freeze
  FIELDS = [ :_slugs, :updated_at, :image, "products._slugs", "products.published", "products.updated_at", "products.images" ].freeze

  Entry = Struct.new(:path, :lastmod, :images)

  def show
    expires_in 1.hour, public: true
    render xml: build_xml
  end

  private

    def build_xml
      base_url = SiteUrl.base(request.base_url)
      builder = Nokogiri::XML::Builder.new(encoding: "UTF-8") do |xml|
        xml.urlset(NAMESPACES) do
          entries.each do |entry|
            PageMeta::LOCALES.each { |code| url(xml, base_url, code, entry) }
          end
        end
      end
      builder.to_xml
    end

    def entries
      list = STATIC_PATHS.map { |path| Entry.new(path, nil, []) }
      Collection.published.only(*FIELDS).each do |collection|
        list << Entry.new(collection.slug, collection.updated_at, [ collection.image&.url ])
        collection.products.select(&:published).each do |product|
          list << Entry.new("#{collection.slug}/#{product.slug}", product.updated_at, product.images.map(&:url))
        end
      end
      list
    end

    def url(xml, base_url, code, entry)
      xml.url do
        xml.loc PageMeta.url(base_url, code, entry.path)
        xml.lastmod entry.lastmod.utc.iso8601 if entry.lastmod
        PageMeta.alternates(base_url, entry.path).each do |hreflang, href|
          xml["xhtml"].link(rel: "alternate", hreflang: hreflang, href: href)
        end
        entry.images.compact_blank.uniq.first(MAX_IMAGES).each { |image| xml["image"].image { xml["image"].loc image } }
      end
    end
end
