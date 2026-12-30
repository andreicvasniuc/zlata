# Helpers of the page content that Rails renders inside the shell (app/views/home/content).
# The texts and the links follow the language of the page: `@meta.locale`.
module PageContentHelper
  # The chunks of the app that draw each kind of content. Their styles load with the page, so the content looks right
  # before the app has fetched them.
  VIEW_CHUNKS = {
    home: "HomeView", collection_list: "CollectionListView", collection: "CollectionView", product: "ProductView",
    contacts: "ContactsView"
  }.freeze

  def page_chunks(content)
    view = content && VIEW_CHUNKS[content[:kind]]
    view ? [ "src/app/layouts/AppLayout.vue", "src/app/views/#{view}.vue" ] : []
  end

  # text of the page in its language (config/locales/shell.*.yml)
  def shell_t(key, **options)
    I18n.t("shell.#{key}", locale: @meta.locale, **options)
  end

  # link to a page of the site, e.g. shell_path("/collections"); Ukrainian, the default, has no prefix
  def shell_path(path = "/")
    prefix = @meta.locale.to_s == PageMeta::DEFAULT_LOCALE ? "" : "/#{@meta.locale}"
    "#{prefix}#{path == '/' ? '' : path}".presence || "/"
  end

  def shell_price(product)
    PriceLabel.call(product.price, product.currency, @meta.locale)
  end

  # the cover photo first, the others in their order
  def cover_first(images)
    images.partition(&:is_cover).flatten
  end

  # the cover photo of an item, as the API gives it (`cover_image`)
  def cover_url(images)
    images.select(&:is_cover).last&.url
  end

  # the language links of the header
  def language_links
    [ [ "en", "EN", "English" ], [ "ua", "UA", "Українська" ], [ "ro", "RO", "Română" ], [ "ru", "RU", "Русский" ] ].map do |locale, code, title|
      hreflang = PageMeta::HTML_LANGS.fetch(locale)
      { locale: locale, code: code, title: title, hreflang: hreflang, url: @meta.alternates[hreflang],
        current: locale == @meta.locale.to_s }
    end
  end
end
