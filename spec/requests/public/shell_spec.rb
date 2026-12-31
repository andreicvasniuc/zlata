require 'rails_helper'

RSpec.describe 'Public SPA shell (meta tags, hreflang, 404)', type: :request do
  let!(:collection) { create_collection('Queen', description: '<p>Dresses   for queens</p>') }
  let!(:product) { create_product(collection, 'Elayza', description: 'A very elegant dress') }

  before do
    collection.create_image(url: 'https://img.example.test/collection.jpg')
    create_image(product, 'https://img.example.test/first.jpg')
    create_image(product, 'https://img.example.test/cover.jpg', is_cover: true)
  end

  def shell(path)
    get path.presence || '/'
    Nokogiri::HTML(response.body)
  end

  def meta(doc, selector)
    doc.at_css(selector)&.[]('content')
  end

  # the schema.org blocks of the page
  def json_ld(doc)
    doc.css('script[type="application/ld+json"]').map { |script| JSON.parse(script.text) }
  end

  describe 'static pages' do
    it 'renders the home page in the default locale with alternates for every locale' do
      doc = shell('')

      expect(response).to have_http_status(:ok)
      expect(doc.at_css('html')['lang']).to eq('uk')
      expect(doc.at_css('title').text).to eq('Zlata весільна мода – весільні сукні та аксесуари')
      expect(doc.at_css('link[rel=canonical]')['href']).to eq('http://www.example.com/')
      hreflangs = doc.css('link[rel=alternate]').to_h { |link| [ link['hreflang'], link['href'] ] }
      expect(hreflangs).to eq(
        'en' => 'http://www.example.com/en', 'uk' => 'http://www.example.com/', 'ru' => 'http://www.example.com/ru',
        'ro' => 'http://www.example.com/ro', 'x-default' => 'http://www.example.com/en'
      )
    end

    it 'names Ukrainian "uk" in lang and og:locale, and keeps "ua" only in URLs' do
      { '' => %w[uk uk_UA], '/ua' => %w[uk uk_UA], '/en' => %w[en en_US], '/ru' => %w[ru ru_RU], '/ro' => %w[ro ro_RO] }.each do |path, (lang, og)|
        doc = shell(path)

        expect(doc.at_css('html')['lang']).to eq(lang), path
        expect(meta(doc, 'meta[property="og:locale"]')).to eq(og), path
        expect(doc.css('link[rel=alternate]').map { |link| link['hreflang'] }).not_to include('ua'), path
      end
    end

    it 'lets /ua and / share one canonical URL, the unprefixed one' do
      { '/ua' => '/', '/ua/collections' => '/collections', '/ua/queen' => '/queen', '/ua/queen/elayza' => '/queen/elayza' }.each do |path, canonical|
        doc = shell(path)

        expect(doc.at_css('link[rel=canonical]')['href']).to eq("http://www.example.com#{canonical}"), path
        expect(meta(doc, 'meta[property="og:url"]')).to eq("http://www.example.com#{canonical}"), path
        expect(doc.at_css('link[hreflang=uk]')['href']).to eq("http://www.example.com#{canonical}"), path
      end
    end

    it 'uses the URL locale for lang and strings' do
      doc = shell('/en/collections')

      expect(doc.at_css('html')['lang']).to eq('en')
      expect(doc.at_css('title').text).to eq('Wedding dress collections | Zlata')
      expect(doc.at_css('link[rel=canonical]')['href']).to eq('http://www.example.com/en/collections')
    end

    it 'covers accessories, contacts and the privacy policy in all four locales' do
      %w[en ua ru ro].each do |locale|
        %w[accessories contacts privacy].each do |page|
          doc = shell("/#{locale}/#{page}")

          expect(response).to have_http_status(:ok)
          expect(doc.at_css('html')['lang']).to eq(locale == 'ua' ? 'uk' : locale)
          expect(doc.at_css('title').text).to be_present
        end
      end
    end
  end

  describe 'photos of the grids' do
    it 'load the first row of a collection and of the list pages at once' do
      %w[One Two Three].each { |name| create_product(collection, name) }
      3.times { |index| create_collection("More #{index}") }

      expect(shell('/queen').css('#portfolio img').map { |image| image['loading'] }).to eq(%w[eager eager eager lazy])
      expect(shell('/collections').css('#portfolio img').map { |image| image['loading'] }).to eq(%w[eager eager eager lazy])
    end
  end

  describe 'titles and descriptions of the fixed pages' do
    it 'gives every page its own title and description, in the language of the URL' do
      %w[en ua ru ro].each do |locale|
        pages = [ '', 'collections', 'accessories', 'contacts', 'privacy' ].map do |page|
          doc = shell("/#{locale}/#{page}")
          [ doc.at_css('title').text, meta(doc, 'meta[name=description]') ]
        end

        expect(pages.map(&:first).uniq.size).to eq(pages.size), locale
        expect(pages.map(&:last).uniq.size).to eq(pages.size), locale
        expect(pages.first.first).to eq(I18n.t('seo.templates.home_title', locale: locale))
        expect(pages.first.last).not_to eq(I18n.t('seo.site_name', locale: locale))
      end
    end
  end

  describe 'the saved list' do
    it 'is a page of its own in every locale, not a collection, and is kept out of the index' do
      %w[en ua ru ro].each do |locale|
        doc = shell("/#{locale}/saved")

        expect(response).to have_http_status(:ok), locale
        expect(doc.at_css('title').text).to eq("#{I18n.t('seo.saved', locale: locale)} | #{I18n.t('seo.site_name', locale: locale)}")
        expect(meta(doc, 'meta[name=robots]')).to eq('noindex')
      end
    end

    it 'does not noindex the other static pages' do
      doc = shell('/en/contacts')

      expect(doc.at_css('meta[name=robots]')).to be_nil
    end

    it 'is not in the sitemap' do
      get '/sitemap.xml'

      expect(response.body).not_to include('/saved')
    end
  end

  describe 'the privacy policy' do
    it 'is a page of its own, not a collection, and stays indexable' do
      doc = shell('/ro/privacy')

      expect(response).to have_http_status(:ok)
      expect(doc.at_css('title').text).to eq('Politica de confidențialitate | Zlata moda de nuntă')
      expect(meta(doc, 'meta[name=robots]')).to be_nil
    end
  end

  describe 'analytics' do
    after { ENV.delete('GA_MEASUREMENT_ID') }

    it 'puts nothing in the shell without GA_MEASUREMENT_ID' do
      ENV.delete('GA_MEASUREMENT_ID')

      expect(shell('/en').at_css('meta[name=ga-measurement-id]')).to be_nil
    end

    it 'passes the measurement ID to the public shell, not to the admin shell' do
      ENV['GA_MEASUREMENT_ID'] = 'G-TEST12345'

      expect(meta(shell('/en/queen'), 'meta[name=ga-measurement-id]')).to eq('G-TEST12345')
      expect(shell('/admin').at_css('meta[name=ga-measurement-id]')).to be_nil
    end

    it 'ignores a value that is not a measurement ID' do
      ENV['GA_MEASUREMENT_ID'] = '"><script>alert(1)</script>'

      expect(shell('/en').at_css('meta[name=ga-measurement-id]')).to be_nil
    end
  end

  describe 'a collection page' do
    it 'renders title, plain-text description, Open Graph tags and hreflang' do
      doc = shell('/en/queen')

      expect(response).to have_http_status(:ok)
      expect(doc.at_css('title').text).to eq('Queen wedding dress collection | Zlata')
      expect(meta(doc, 'meta[name=description]')).to eq('Dresses for queens')
      expect(meta(doc, 'meta[property="og:title"]')).to eq('Queen wedding dress collection | Zlata')
      expect(meta(doc, 'meta[property="og:image"]')).to eq('https://img.example.test/collection.jpg')
      expect(meta(doc, 'meta[property="og:url"]')).to eq('http://www.example.com/en/queen')
      expect(doc.at_css('link[hreflang=ru]')['href']).to eq('http://www.example.com/ru/queen')
    end

    it 'says what the page is in every language, and has its own wording for accessories' do
      create_collection('Pearls', has_accessories: true, description: '')

      expect(shell('/ua/queen').at_css('title').text).to eq('Колекція весільних суконь Queen | Zlata')
      expect(shell('/ru/queen').at_css('title').text).to eq('Коллекция свадебных платьев Queen | Zlata')
      expect(shell('/ro/queen').at_css('title').text).to eq('Colecția de rochii de mireasă Queen | Zlata')
      doc = shell('/en/pearls')
      expect(doc.at_css('title').text).to eq('Pearls – bridal accessories | Zlata')
      expect(meta(doc, 'meta[name=description]')).to eq('Pearls: bridal accessories by Zlata. Browse the models and get in touch with us.')
    end

    it 'describes a collection without a description from the template' do
      create_collection('Plain', description: '')

      expect(meta(shell('/en/plain'), 'meta[name=description]')).to eq(
        'The Plain collection of wedding dresses by Zlata. Browse all models and book a fitting.'
      )
    end

    it 'uses its own title and description in the language of the URL, and the template in the others' do
      custom = create_collection('Custom')
      custom.update!(seo_title: 'A <b>custom</b> title', seo_description: 'A custom   description')
      I18n.with_locale(:ua) { custom.update!(seo_title: 'Власний заголовок') }

      doc = shell('/en/custom')
      expect(doc.at_css('title').text).to eq('A custom title')
      expect(meta(doc, 'meta[name=description]')).to eq('A custom description')
      expect(meta(doc, 'meta[property="og:title"]')).to eq('A custom title')

      doc = shell('/ua/custom')
      expect(doc.at_css('title').text).to eq('Власний заголовок')
      expect(meta(doc, 'meta[name=description]')).to eq('About Custom')
      expect(shell('/ro/custom').at_css('title').text).to eq('Colecția de rochii de mireasă Custom | Zlata')
    end

    it 'ignores a blank own title' do
      create_collection('Blank').update!(seo_title: '  ')

      expect(shell('/en/blank').at_css('title').text).to eq('Blank wedding dress collection | Zlata')
    end

    it 'shows an ampersand in its own title once, not escaped twice' do
      create_collection('Lace').update!(seo_title: 'Lace & tulle')

      expect(shell('/en/lace').at_css('title').text).to eq('Lace & tulle')
    end

    it 'keeps the unprefixed URL self-canonical and points x-default to English' do
      doc = shell('/queen')

      expect(doc.at_css('link[rel=canonical]')['href']).to eq('http://www.example.com/queen')
      expect(doc.at_css('link[hreflang=x-default]')['href']).to eq('http://www.example.com/en/queen')
    end

    it 'answers 404 for an unknown or unpublished collection' do
      create_collection('Hidden', published: false)

      %w[/nope /en/nope /hidden].each do |path|
        doc = shell(path)

        expect(response).to have_http_status(:not_found), path
        expect(doc.at_css('div#app')).to be_present
        expect(meta(doc, 'meta[name=robots]')).to eq('noindex')
        expect(doc.at_css('link[rel=canonical]')).to be_nil
      end
    end
  end

  describe 'a product page' do
    it 'uses the cover image and the product description' do
      doc = shell('/en/queen/elayza')

      expect(response).to have_http_status(:ok)
      expect(doc.at_css('title').text).to eq('Elayza wedding dress – Queen collection | Zlata')
      expect(meta(doc, 'meta[name=description]')).to eq('A very elegant dress')
      expect(meta(doc, 'meta[property="og:image"]')).to eq('https://img.example.test/cover.jpg')
      expect(doc.at_css('link[rel=canonical]')['href']).to eq('http://www.example.com/en/queen/elayza')
    end

    it 'answers 404 for an unknown or unpublished product, or a product of another collection' do
      create_product(collection, 'Secret', published: false)
      create_collection('King')

      %w[/queen/nope /queen/secret /king/elayza /queen/elayza/extra].each do |path|
        shell(path)

        expect(response).to have_http_status(:not_found), path
      end
    end

    it 'has no price tags or Product data without a price' do
      doc = shell('/en/queen/elayza')

      expect(meta(doc, 'meta[property="og:type"]')).to eq('website')
      expect(doc.at_css('meta[property^="product:price"]')).to be_nil
      expect(json_ld(doc).map { |data| data['@type'] }).to eq(%w[BreadcrumbList])
    end

    it 'adds the price as Open Graph tags and schema.org JSON-LD' do
      priced = create_product(collection, 'Priced', description: 'A priced dress', price: 1200, currency: 'EUR')
      create_image(priced, 'https://img.example.test/priced.jpg', is_cover: true)

      doc = shell('/en/queen/priced')

      expect(meta(doc, 'meta[property="og:type"]')).to eq('product')
      expect(meta(doc, 'meta[property="product:price:amount"]')).to eq('1200')
      expect(meta(doc, 'meta[property="product:price:currency"]')).to eq('EUR')
      expect(json_ld(doc).first).to eq(
        '@context' => 'https://schema.org', '@type' => 'Product', 'name' => 'Priced', 'description' => 'A priced dress',
        'image' => 'https://img.example.test/priced.jpg', 'url' => 'http://www.example.com/en/queen/priced',
        'offers' => { '@type' => 'AggregateOffer', 'lowPrice' => 1200, 'priceCurrency' => 'EUR' }
      )
      expect(json_ld(doc).map { |data| data['@type'] }).to eq(%w[Product BreadcrumbList])
    end

    it 'escapes the product text in the JSON-LD' do
      create_product(collection, 'Evil', description: '</script><script>alert(1)</script> & co', price: 100, currency: 'USD')

      shell('/en/queen/evil')

      blocks = response.body.scan(%r{<script type="application/ld\+json">(.*?)</script>}m).flatten
      expect(blocks.size).to eq(2)
      expect(response.body).not_to include('<script>alert')
      expect(blocks).to all(satisfy { |data| !data.match?(/[<>&]/) })
      expect(JSON.parse(blocks.first)['name']).to eq('Evil')
    end

    it 'says what the page is, with the collection, in every language' do
      expect(shell('/ua/queen/elayza').at_css('title').text).to eq('Весільна сукня Elayza – колекція Queen | Zlata')
      expect(shell('/ru/queen/elayza').at_css('title').text).to eq('Свадебное платье Elayza – коллекция Queen | Zlata')
      expect(shell('/ro/queen/elayza').at_css('title').text).to eq('Rochie de mireasă Elayza – colecția Queen | Zlata')
    end

    it 'has its own wording for an accessory' do
      pearls = create_collection('Pearls', has_accessories: true)
      create_product(pearls, 'Tiara', description: '')

      doc = shell('/en/pearls/tiara')

      expect(doc.at_css('title').text).to eq('Tiara – bridal accessory | Zlata')
      expect(meta(doc, 'meta[name=description]')).to eq('Tiara, a bridal accessory by Zlata. See the photos and get in touch with us.')
      expect(shell('/ua/pearls/tiara').at_css('title').text).to eq('Tiara – весільний аксесуар | Zlata')
    end

    it 'uses its own title and description, in the language of the URL' do
      custom = create_product(collection, 'Custom')
      custom.update!(seo_title: 'Buy Custom', seo_description: 'Custom <i>dress</i> by Zlata')

      doc = shell('/en/queen/custom')

      expect(doc.at_css('title').text).to eq('Buy Custom')
      expect(meta(doc, 'meta[name=description]')).to eq('Custom dress by Zlata')
      expect(shell('/ro/queen/custom').at_css('title').text).to eq('Rochie de mireasă Custom – colecția Queen | Zlata')
    end

    it 'falls back to a description from the template when there is none' do
      create_product(collection, 'Plain', description: '')

      expect(meta(shell('/en/queen/plain'), 'meta[name=description]')).to eq(
        'Plain wedding dress from the Queen collection by Zlata. See the photos and book a fitting.'
      )
    end
  end

  describe 'structured data' do
    it 'describes the organization and the site on the home page, with the social profiles' do
      SocialNetworking.create!(name: 'Instagram', url: 'https://instagram.com/zlata', published: true)
      SocialNetworking.create!(name: 'Hidden', url: 'https://hidden.example.test', published: false)
      SocialNetworking.create!(name: 'Phone', url: 'tel:+40000000', published: true)

      organization, site = json_ld(shell('/en'))

      expect(organization).to include('@type' => 'Organization', 'name' => 'Zlata wedding fashion', 'url' => 'http://www.example.com/en',
                                      'sameAs' => [ 'https://instagram.com/zlata' ])
      expect(organization['logo']).to match(%r{\Ahttp://www\.example\.com/build/assets/logo-black-[^/]+\.png\z})
      expect(site).to include('@type' => 'WebSite', 'name' => 'Zlata wedding fashion', 'url' => 'http://www.example.com/en', 'inLanguage' => 'en')
    end

    it 'leaves the social profiles out when there are none' do
      organization, = json_ld(shell('/ro'))

      expect(organization).not_to have_key('sameAs')
      expect(organization['name']).to eq('Zlata moda de nuntă')
    end

    it 'puts a breadcrumb trail on the inner pages, like the one on the page' do
      create_collection('Pearls', has_accessories: true)

      {
        '/en/collections' => [ [ 'Home', '/en' ], [ 'All Collections', '/en/collections' ] ],
        '/en/contacts' => [ [ 'Home', '/en' ], [ 'Contacts', '/en/contacts' ] ],
        '/ua/queen' => [ [ 'Головна', '/' ], [ 'Всі Колекції', '/collections' ], [ 'Queen', '/queen' ] ],
        '/en/pearls' => [ [ 'Home', '/en' ], [ 'All Accessories', '/en/accessories' ], [ 'Pearls', '/en/pearls' ] ],
        '/ro/queen/elayza' => [ [ 'Home', '/ro' ], [ 'Toate Colecțiile', '/ro/collections' ], [ 'Queen', '/ro/queen' ], [ 'Elayza', '/ro/queen/elayza' ] ]
      }.each do |path, trail|
        breadcrumb = json_ld(shell(path)).find { |data| data['@type'] == 'BreadcrumbList' }

        expect(breadcrumb['itemListElement'].map { |item| [ item['name'], item['item'].delete_prefix('http://www.example.com').presence || '/' ] }).to eq(trail), path
        expect(breadcrumb['itemListElement'].map { |item| item['position'] }).to eq((1..trail.size).to_a), path
      end
    end

    it 'has no breadcrumb on the home page, and no structured data on the saved list or an unknown page' do
      expect(json_ld(shell('/en')).map { |data| data['@type'] }).not_to include('BreadcrumbList')
      expect(json_ld(shell('/en/saved'))).to be_empty
      expect(json_ld(shell('/en/nope'))).to be_empty
    end
  end

  describe 'the content in the HTML' do
    def page(path)
      @doc = shell(path)
      @doc.at_css('div#app')
    end

    before do
      Admin::Color.create!(name: 'Ivory')
      Admin::Size.create!(name: 'M')
    end

    it 'puts the header, the menu, the language links and the footer around every page' do
      app = page('/en/queen')

      expect(app.css('header.site-header nav.main-menu a').map { |link| link['href'] }).to eq(%w[/en /en/collections /en/accessories /en/contacts])
      # phones have no room for that menu, and the app's drawer is not there yet
      expect(app.css('.site-header-mobile .server-menu nav a').map { |link| link['href'] }).to eq(%w[/en /en/collections /en/accessories /en/contacts])
      expect(app.at_css('.main-menu li.active a').text.strip).to eq('Collections')
      expect(app.css('.language-selector a').to_h { |link| [ link['hreflang'], link['href'] ] }).to eq(
        'en' => 'http://www.example.com/en/queen', 'uk' => 'http://www.example.com/queen',
        'ro' => 'http://www.example.com/ro/queen', 'ru' => 'http://www.example.com/ru/queen'
      )
      expect(app.at_css('.language-selector a[aria-current=true]')['data-locale']).to eq('en')
      expect(app.at_css('.site-logo img')['src']).to match(%r{\A/build/assets/logo-black-.+\.png\z})
      expect(app.at_css('footer a')['href']).to eq('/en/privacy')
    end

    it 'links Ukrainian pages without a prefix' do
      app = page('/ua/queen')

      expect(app.css('.main-menu a').map { |link| link['href'] }).to eq(%w[/ /collections /accessories /contacts])
      expect(app.css('.language-selector a[hreflang=uk]').first['aria-current']).to eq('true')
    end

    it 'has a product page with the name as the only H1, the price, the photos, colors, sizes and the description' do
      priced = create_product(collection, 'Priced', description: 'A priced dress', price: 1200, currency: 'EUR',
                                                    color_ids: [ Admin::Color.first.id.to_s ], size_ids: [ Admin::Size.first.id.to_s ])
      create_image(priced, 'https://img.example.test/p1.jpg')
      create_image(priced, 'https://img.example.test/p2.jpg', is_cover: true)

      app = page('/en/queen/priced')

      expect(app.css('h1').map(&:text)).to eq(%w[Priced])
      expect(app.at_css('.price').text).to eq('from €1,200')
      expect(app.css('.gallery a').map { |link| link['href'] }).to eq(%w[https://img.example.test/p2.jpg https://img.example.test/p1.jpg])
      expect(app.css('.gallery img').map { |image| image['alt'] }).to eq([ 'Priced wedding dress, photo 1', 'Priced wedding dress, photo 2' ])
      expect(app.css('.gallery img').map { |image| [ image['loading'], image['fetchpriority'] ] }).to eq([ %w[eager high], [ 'lazy', nil ] ])
      expect(app.css('.gallery img').map { |image| [ image['width'], image['height'] ] }.uniq).to eq([ %w[600 800] ])
      expect(app.css('.extra-field').map { |field| [ field.at_css('.field-label').text, field.css('.chip').map(&:text) ] }).to eq(
        [ [ 'Colors', %w[Ivory] ], [ 'Sizes', %w[M] ] ]
      )
      expect(app.at_css('.description').text).to eq('A priced dress')
      expect(app.css('.breadcrumb a').map { |link| link['href'] }).to eq(%w[/en /en/collections /en/queen])
      expect(app.at_css('.breadcrumb .active').text.strip).to eq('Priced')
      expect(app.at_css('a.inquire')['href']).to eq('/en/contacts?product=Priced')
    end

    it 'links the previous and the next product, with the position, on a product page' do
      create_product(collection, 'Second')
      create_product(collection, 'Third')
      names = Admin::Collection.find(collection.id).products.select(&:published).map(&:name)
      middle = names[1]

      app = page("/en/queen/#{middle.downcase}")

      expect(app.css('.navigation a').map { |link| link['href'] }).to eq(names.values_at(0, 2).map { |name| "/en/queen/#{name.downcase}" })
      expect(app.at_css('.navigation .position').text).to eq('2 / 3')
    end

    it 'has no navigation on a collection of one product' do
      expect(page('/en/queen/elayza').at_css('.navigation')).to be_nil
    end

    it 'says the price is on request when there is none, and leaves out empty colors and sizes' do
      app = page('/en/queen/elayza')

      expect(app.at_css('.price').text).to eq('Price upon inquiry')
      expect(app.css('.extra-field')).to be_empty
    end

    it 'writes a product page in the language of the URL' do
      Admin::Collection.find(collection.id).products.first.tap { |item| item.update!(name_translations: item.name_translations.merge('ro' => 'Elayza RO')) }

      app = page('/ro/queen/elayza')

      expect(app.at_css('h1').text).to eq('Elayza RO')
      expect(app.at_css('.price').text).to eq('Preț la cerere')
    end

    it 'lists the published products of a collection with links, photos and prices' do
      create_product(collection, 'Secret', published: false)
      priced = create_product(collection, 'Priced', price: 900, currency: 'USD')
      create_image(priced, 'https://img.example.test/cover.jpg', is_cover: true)

      app = page('/en/queen')

      expect(app.css('h1').map(&:text)).to eq(%w[Queen])
      expect(app.css('.portfolio-item a').map { |link| link['href'] }).to contain_exactly('/en/queen/elayza', '/en/queen/priced')
      expect(app.css('.portfolio-item').find { |item| item.at_css('h3').text == 'Priced' }.then { |item| [ item.at_css('img')['src'], item.at_css('.price').text ] })
        .to eq([ 'https://img.example.test/cover.jpg', 'from $900' ])
      expect(app.css('.breadcrumb a').map { |link| link['href'] }).to eq(%w[/en /en/collections])
    end

    it 'shows the intro of a collection under its heading, and nothing when there is none' do
      create_collection('Pearls', description: 'Dresses with pearl embroidery.')
      create_collection('Plain', description: '')

      expect(page('/en/pearls').at_css('.page-band .page-lead').text).to eq('Dresses with pearl embroidery.')
      expect(page('/en/plain').at_css('.page-lead')).to be_nil
    end

    it 'lists the collections on /collections and the accessories on /accessories' do
      create_collection('Belts', has_accessories: true)

      expect(page('/en/collections').css('.portfolio-item a').map { |link| link['href'] }).to eq(%w[/en/queen])
      expect(@doc.at_css('h1').text).to eq('All Collections')
      expect(page('/en/accessories').css('.portfolio-item a').map { |link| link['href'] }).to eq(%w[/en/belts])
      expect(@doc.at_css('h1').text).to eq('All Accessories')
      expect(@doc.at_css('.main-menu li.active a').text.strip).to eq('Accessories')
    end

    it 'shows the home page with the slider and the top dresses' do
      slider = Admin::Slider.create!(name: 'Home', published: true)
      slide = slider.slides.create!(title: 'New season', link_text: 'See it', link_url: '/queen', published: true)
      slide.create_image(url: 'https://img.example.test/slide.jpg')
      slider.slides.create!(title: 'Draft', published: false)
      top = create_product(collection, 'Top one', is_top: true)
      create_image(top, 'https://img.example.test/top.jpg', is_cover: true)

      app = page('/en')

      expect(app.css('h1').map(&:text)).to eq([ 'Zlata wedding fashion' ])
      expect(app.css('.slide-carousel h2').map(&:text)).to eq([ 'New season' ])
      expect(app.at_css('.slide-link a')['href']).to eq('/en/queen')
      expect(app.at_css('.slide-carousel img')['src']).to eq('https://img.example.test/slide.jpg')
      expect(%w[alt loading fetchpriority].map { |name| app.at_css('.slide-carousel img')[name] }).to eq([ 'New season', 'eager', 'high' ])
      expect(app.css('.top-products .portfolio-item a').map { |link| link['href'] }).to eq(%w[/en/queen/top-one])
      expect(app.at_css('.top-products .portfolio-item img')['src']).to eq('https://img.example.test/top.jpg')
      expect(app.at_css('.main-menu li.active a').text.strip).to eq('Home')
    end

    it 'shows the home page without a slider' do
      app = page('/en')

      expect(app.css('.slide-carousel')).to be_empty
      expect(app.at_css('.top-products')).to be_present
    end

    it 'lists the contact groups on the contacts page' do
      group = Admin::ContactGroup.create!(name: 'Sales', css_class: 'ti-mobile', published: true)
      group.contacts.create!(name: '+380 00 000 00 00', published: true)
      Admin::ContactGroup.create!(name: 'Hidden', published: false)

      app = page('/en/contacts')

      expect(app.css('h1').map(&:text)).to eq(%w[Contacts])
      expect(app.css('.contact-card').map { |card| [ card.at_css('h2').text, card.css('.contact-card-value').map(&:text) ] }).to eq(
        [ [ 'Sales', [ '+380 00 000 00 00' ] ] ]
      )
    end

    it 'escapes the texts' do
      create_product(collection, '<b>Bold</b>', description: '<script>alert(1)</script>')

      page('/en/queen/bold')

      expect(response.body).not_to include('<script>alert')
      expect(response.body).not_to include('<b>Bold</b>')
    end

    it 'leaves the saved list, the privacy policy and the not-found page to the app' do
      %w[/en/saved /en/privacy /en/nope].each do |path|
        expect(page(path).element_children).to be_empty, path
      end
    end

    it 'puts one shell in the page: the app finds its content in #app' do
      app = page('/en/queen')

      expect(app.element_children.map { |node| node['id'] }).to eq(%w[server-content])
    end
  end

  describe 'the HTML shell' do
    it 'loads the new app and is not cached' do
      shell('')

      expect(response.body).to match(%r{<script src="/build/assets/app-[^"]+\.js" type="module"})
      expect(response.headers['cache-control']).not_to include('immutable')
    end
  end

  describe 'the canonical host' do
    after { ENV.delete('SITE_URL') }

    it 'uses SITE_URL for canonical, Open Graph, hreflang and JSON-LD instead of the request host' do
      ENV['SITE_URL'] = 'https://zlata-weddingfashion.com/'
      create_product(collection, 'Priced', price: 1200, currency: 'EUR')

      doc = shell('/en/queen/priced')

      expect(doc.at_css('link[rel=canonical]')['href']).to eq('https://zlata-weddingfashion.com/en/queen/priced')
      expect(meta(doc, 'meta[property="og:url"]')).to eq('https://zlata-weddingfashion.com/en/queen/priced')
      expect(doc.at_css('link[hreflang=uk]')['href']).to eq('https://zlata-weddingfashion.com/queen/priced')
      expect(json_ld(doc).first['url']).to eq('https://zlata-weddingfashion.com/en/queen/priced')
    end

    it 'ignores a SITE_URL that is not an origin' do
      ENV['SITE_URL'] = '"><script>alert(1)</script>'

      expect(shell('/en').at_css('link[rel=canonical]')['href']).to eq('http://www.example.com/en')
    end

    it 'redirects www to the main host with a 301, keeping the path and the query' do
      ENV['SITE_URL'] = 'https://zlata-weddingfashion.com'

      get '/en/queen?x=1', headers: { 'HOST' => 'www.zlata-weddingfashion.com' }

      expect(response).to have_http_status(:moved_permanently)
      expect(response.location).to eq('https://zlata-weddingfashion.com/en/queen?x=1')
    end

    it 'redirects the www home page and the sitemap too' do
      ENV['SITE_URL'] = 'https://zlata-weddingfashion.com'

      get '/', headers: { 'HOST' => 'www.zlata-weddingfashion.com' }
      expect(response.location).to eq('https://zlata-weddingfashion.com/')

      get '/sitemap.xml', headers: { 'HOST' => 'www.zlata-weddingfashion.com' }
      expect(response.location).to eq('https://zlata-weddingfashion.com/sitemap.xml')
    end

    it 'does not redirect the main host, other hosts, or anything without SITE_URL' do
      get '/en', headers: { 'HOST' => 'www.zlata-weddingfashion.com' }
      expect(response).to have_http_status(:ok)

      ENV['SITE_URL'] = 'https://zlata-weddingfashion.com'
      get '/en', headers: { 'HOST' => 'zlata-weddingfashion.com' }
      expect(response).to have_http_status(:ok)
      get '/en', headers: { 'HOST' => 'zlata.herokuapp.com' }
      expect(response).to have_http_status(:ok)
    end
  end

  describe 'compression' do
    it 'gzips the shell and the sitemap for clients that accept it, and only for them' do
      get '/en', headers: { 'Accept-Encoding' => 'gzip' }
      expect(response.headers['content-encoding']).to eq('gzip')

      get '/sitemap.xml', headers: { 'Accept-Encoding' => 'gzip' }
      expect(response.headers['content-encoding']).to eq('gzip')

      get '/en', headers: { 'Accept-Encoding' => 'identity' }
      expect(response.headers['content-encoding']).to be_nil
    end

    it 'gzips the JSON API' do
      get '/en/api/collections/dresses', headers: { 'Accept-Encoding' => 'gzip' }

      expect(response.headers['content-encoding']).to eq('gzip')
    end
  end

  describe 'GET /sitemap.xml' do
    let(:doc) do
      get '/sitemap.xml'
      Nokogiri::XML(response.body).tap(&:remove_namespaces!)
    end

    def url_node(loc)
      doc.css('url').find { |url| url.at_css('loc').text == loc }
    end

    it 'lists every page in all four languages: Ukrainian unprefixed, the others prefixed' do
      create_collection('Hidden', published: false)
      create_product(collection, 'Secret', published: false)

      expect(doc.css('url > loc').map(&:text)).to match_array(
        %w[/ /collections /accessories /contacts /privacy /queen /queen/elayza].flat_map do |path|
          [ path, "/en#{path.delete_suffix('/')}", "/ru#{path.delete_suffix('/')}", "/ro#{path.delete_suffix('/')}" ]
        end.map { |path| "http://www.example.com#{path}" }
      )
      expect(response.media_type).to eq('application/xml')
    end

    it 'gives every language version the full set of alternates, and no `ua` code' do
      %w[/queen/elayza /en/queen/elayza /ru/queen/elayza /ro/queen/elayza].each do |path|
        alternates = url_node("http://www.example.com#{path}").css('link').to_h { |link| [ link['hreflang'], link['href'] ] }

        expect(alternates).to eq(
          'en' => 'http://www.example.com/en/queen/elayza', 'uk' => 'http://www.example.com/queen/elayza',
          'ru' => 'http://www.example.com/ru/queen/elayza', 'ro' => 'http://www.example.com/ro/queen/elayza',
          'x-default' => 'http://www.example.com/en/queen/elayza'
        )
      end
    end

    it 'adds the photos of a product and the image of a collection' do
      expect(url_node('http://www.example.com/en/queen/elayza').css('image > loc').map(&:text)).to eq(
        %w[https://img.example.test/first.jpg https://img.example.test/cover.jpg]
      )
      expect(url_node('http://www.example.com/queen').css('image > loc').map(&:text)).to eq(%w[https://img.example.test/collection.jpg])
      expect(url_node('http://www.example.com/collections').css('image')).to be_empty
    end

    it 'uses SITE_URL instead of the request host' do
      ENV['SITE_URL'] = 'https://zlata-weddingfashion.com'

      expect(doc.css('url > loc').map(&:text)).to all(start_with('https://zlata-weddingfashion.com/'))
    ensure
      ENV.delete('SITE_URL')
    end
  end
end
