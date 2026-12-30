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

  describe 'static pages' do
    it 'renders the home page in the default locale with alternates for every locale' do
      doc = shell('')

      expect(response).to have_http_status(:ok)
      expect(doc.at_css('html')['lang']).to eq('uk')
      expect(doc.at_css('title').text).to eq('Zlata весільна мода')
      expect(doc.at_css('link[rel=canonical]')['href']).to eq('http://www.example.com/')
      hreflangs = doc.css('link[rel=alternate]').to_h { |link| [link['hreflang'], link['href']] }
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
      expect(doc.at_css('title').text).to eq('All Collections | Zlata wedding fashion')
      expect(doc.at_css('link[rel=canonical]')['href']).to eq('http://www.example.com/en/collections')
    end

    it 'covers accessories, contacts and the privacy policy in all four locales' do
      %w[en ua ru ro].each do |locale|
        %w[accessories contacts privacy].each do |page|
          doc = shell("/#{locale}/#{page}")

          expect(response).to have_http_status(:ok)
          expect(doc.at_css('html')['lang']).to eq(locale == 'ua' ? 'uk' : locale)
          expect(doc.at_css('title').text).to end_with(' | ' + I18n.t('seo.site_name', locale: locale))
        end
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
      expect(doc.at_css('title').text).to eq('Queen | Zlata wedding fashion')
      expect(meta(doc, 'meta[name=description]')).to eq('Dresses for queens')
      expect(meta(doc, 'meta[property="og:title"]')).to eq('Queen | Zlata wedding fashion')
      expect(meta(doc, 'meta[property="og:image"]')).to eq('https://img.example.test/collection.jpg')
      expect(meta(doc, 'meta[property="og:url"]')).to eq('http://www.example.com/en/queen')
      expect(doc.at_css('link[hreflang=ru]')['href']).to eq('http://www.example.com/ru/queen')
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
      expect(doc.at_css('title').text).to eq('Elayza | Zlata wedding fashion')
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

    it 'has no price tags or JSON-LD without a price' do
      doc = shell('/en/queen/elayza')

      expect(meta(doc, 'meta[property="og:type"]')).to eq('website')
      expect(doc.at_css('meta[property^="product:price"]')).to be_nil
      expect(doc.at_css('script[type="application/ld+json"]')).to be_nil
    end

    it 'adds the price as Open Graph tags and schema.org JSON-LD' do
      priced = create_product(collection, 'Priced', description: 'A priced dress', price: 1200, currency: 'EUR')
      create_image(priced, 'https://img.example.test/priced.jpg', is_cover: true)

      doc = shell('/en/queen/priced')

      expect(meta(doc, 'meta[property="og:type"]')).to eq('product')
      expect(meta(doc, 'meta[property="product:price:amount"]')).to eq('1200')
      expect(meta(doc, 'meta[property="product:price:currency"]')).to eq('EUR')
      expect(JSON.parse(doc.at_css('script[type="application/ld+json"]').text)).to eq(
        '@context' => 'https://schema.org', '@type' => 'Product', 'name' => 'Priced', 'description' => 'A priced dress',
        'image' => 'https://img.example.test/priced.jpg', 'url' => 'http://www.example.com/en/queen/priced',
        'offers' => { '@type' => 'AggregateOffer', 'lowPrice' => 1200, 'priceCurrency' => 'EUR' }
      )
    end

    it 'escapes the product text in the JSON-LD' do
      create_product(collection, 'Evil', description: '</script><script>alert(1)</script> & co', price: 100, currency: 'USD')

      shell('/en/queen/evil')

      expect(response.body.scan('<script type="application/ld+json">').size).to eq(1)
      expect(response.body).not_to include('<script>alert')
      json_ld = response.body[%r{<script type="application/ld\+json">(.*?)</script>}m, 1]
      expect(json_ld).not_to match(/[<>&]/)
      expect(JSON.parse(json_ld)['name']).to eq('Evil')
    end

    it 'falls back to the name when there is no description' do
      create_product(collection, 'Plain', description: '')

      expect(meta(shell('/en/queen/plain'), 'meta[name=description]')).to eq('Plain')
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
      expect(JSON.parse(doc.at_css('script[type="application/ld+json"]').text)['url']).to eq('https://zlata-weddingfashion.com/en/queen/priced')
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
          [path, "/en#{path.delete_suffix('/')}", "/ru#{path.delete_suffix('/')}", "/ro#{path.delete_suffix('/')}"]
        end.map { |path| "http://www.example.com#{path}" }
      )
      expect(response.media_type).to eq('application/xml')
    end

    it 'gives every language version the full set of alternates, and no `ua` code' do
      %w[/queen/elayza /en/queen/elayza /ru/queen/elayza /ro/queen/elayza].each do |path|
        alternates = url_node("http://www.example.com#{path}").css('link').to_h { |link| [link['hreflang'], link['href']] }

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
