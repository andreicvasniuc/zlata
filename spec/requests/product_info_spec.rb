require 'rails_helper'
require 'rake'

RSpec.describe 'Product page info texts', type: :request do
  let(:locales) { %w[en ua ru ro] }
  let(:fields) { %w[details_text delivery_text] }

  # production.rb sets config.i18n.fallbacks = true, test.rb does not
  def with_i18n_fallbacks
    previous = I18n.fallbacks
    I18n.fallbacks = I18n::Locale::Fallbacks.new(ua: [ :en ], ru: [ :en ], ro: [ :en ])
    yield
  ensure
    I18n.fallbacks = previous
  end

  def stub_import_file(payload)
    path = "#{Rails.root}/public/data/en.json"
    allow(File).to receive(:exist?).and_call_original
    allow(File).to receive(:exist?).with(path).and_return(true)
    allow(File).to receive(:read).and_call_original
    allow(File).to receive(:read).with(path).and_return(payload.to_json)
  end

  describe 'GET /api/product_info/show' do
    it 'returns empty texts when no document exists yet, without creating one' do
      api_get '/api/product_info/show'

      expect(response).to have_http_status(:ok)
      expect(json['product_info']).to include('details_text' => nil, 'delivery_text' => nil)
      expect(Admin::ProductInfo.count).to eq(0)
    end

    it 'returns the texts of the requested locale, without auth' do
      Admin::ProductInfo.create!(details_text_translations: { 'en' => 'Fabric', 'ua' => 'Тканина' })

      api_get '/ua/api/product_info/show'
      expect(json['product_info']['details_text']).to eq('Тканина')

      api_get '/en/api/product_info/show'
      expect(json['product_info']['details_text']).to eq('Fabric')
    end

    it 'does not fall back to another locale when fallbacks are on' do
      Admin::ProductInfo.create!(details_text_translations: { 'en' => 'Fabric' })

      with_i18n_fallbacks do
        api_get '/ua/api/product_info/show'
      end

      expect(json['product_info']['details_text']).to be_nil
    end
  end

  describe 'admin /admin/product_info' do
    it 'requires a token' do
      api_get '/admin/product_info'
      expect(response).to have_http_status(:unauthorized)

      api_patch '/admin/product_info', { product_info: { details_text: 'x' } }
      expect(response).to have_http_status(:unauthorized)
      expect(Admin::ProductInfo.count).to eq(0)
    end

    it 'GET creates the single document on first use and returns it' do
      headers = auth_headers
      api_get '/admin/product_info', headers: headers

      expect(response).to have_http_status(:ok)
      expect(json['_id']).to match('$oid' => /\A\h{24}\z/)

      api_get '/admin/product_info', headers: headers
      expect(Admin::ProductInfo.count).to eq(1)
    end

    it 'PATCH updates one locale and leaves the others alone' do
      headers = auth_headers
      api_patch '/en/admin/product_info', { product_info: { details_text: 'Fabric' } }, headers: headers
      api_patch '/ua/admin/product_info', { product_info: { details_text: 'Тканина', delivery_text: 'Доставка' } }, headers: headers

      expect(response).to have_http_status(:ok)
      expect(json).to include('details_text' => 'Тканина', 'delivery_text' => 'Доставка')
      info = Admin::ProductInfo.first
      expect(info.details_text_translations).to include('en' => 'Fabric', 'ua' => 'Тканина')
      expect(info.delivery_text_translations).to eq('ua' => 'Доставка')
    end

    it 'PATCH ignores unpermitted fields' do
      api_patch '/admin/product_info', { product_info: { details_text: 'Fabric', other: 'y' } }, headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(json).not_to have_key('other')
    end
  end

  describe 'product field' do
    let(:collection) { create_collection('Spring') }

    it 'POST copies the details text to every locale, like name and description' do
      api_post "/admin/collections/#{collection.id}/products", { product: { name: 'Rose', details_text: 'Silk' } }, headers: auth_headers

      expect(response).to have_http_status(:created)
      expect(json).to include('details_text' => 'Silk')
      product = collection.reload.products.find(oid(json))
      expect(product.details_text_translations).to eq(locales.to_h { |l| [ l, 'Silk' ] })
    end

    it 'has no delivery text of its own: the param is ignored' do
      api_post "/admin/collections/#{collection.id}/products", { product: { name: 'Rose', delivery_text: 'Ship' } }, headers: auth_headers

      expect(response).to have_http_status(:created)
      expect(json).not_to have_key('delivery_text')
    end

    it 'PATCH updates the details text for one locale' do
      product = create_product(collection, 'Rose', details_text: 'Silk')

      api_patch "/ua/admin/collections/#{collection.id}/products/#{product.id}", { product: { details_text: 'Шовк' } }, headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(json['details_text']).to eq('Шовк')
      expect(collection.reload.products.find(product.id).details_text_translations).to include('en' => 'Silk', 'ua' => 'Шовк')
    end

    it 'the public API returns it, and nothing for a locale where the text is empty, even with fallbacks on' do
      product = create_product(collection, 'Rose', details_text: 'Silk')
      product.update!(details_text_translations: { 'en' => 'Silk' })

      with_i18n_fallbacks do
        api_get '/en/api/collections/spring'
        expect(json['collection']['products'].first['details_text']).to eq('Silk')

        api_get '/ua/api/collections/spring'
        expect(json['collection']['products'].first['details_text']).to be_nil
      end
    end
  end

  describe 'export and import' do
    it 'round-trips productInfo and the product details text' do
      collection = create_collection('Spring')
      product = create_product(collection, 'Rose', details_text: 'Silk')
      Admin::ProductInfo.create!(details_text: 'Default fabric', delivery_text: 'Default delivery')

      api_post '/admin/data/export', {}, headers: auth_headers
      exported = json
      expect(exported['data']['productInfo']).to include('details_text' => 'Default fabric')

      Mongoid.purge!
      stub_import_file(exported)
      api_post '/en/admin/data/import', {}, headers: auth_headers

      expect(response).to have_http_status(:ok)
      restored = Admin::Collection.first.products.find(product.id)
      expect(restored).to have_attributes(details_text: 'Silk')
      expect(Admin::ProductInfo.count).to eq(1)
      expect(Admin::ProductInfo.first).to have_attributes(details_text: 'Default fabric', delivery_text: 'Default delivery')
    end

    it 'exports a null productInfo when none exists, and import skips it' do
      api_post '/admin/data/export', {}, headers: auth_headers
      expect(json['data']).to have_key('productInfo')
      expect(json['data']['productInfo']).to be_nil

      stub_import_file(data: { productInfo: nil })
      api_post '/en/admin/data/import', {}, headers: auth_headers
      expect(response).to have_http_status(:ok)
      expect(Admin::ProductInfo.count).to eq(0)
    end
  end

  describe 'rake product_info:seed' do
    before(:all) { Rails.application.load_tasks unless Rake::Task.task_defined?('product_info:seed') }

    def seed
      Rake::Task['product_info:seed'].reenable
      Rake::Task['product_info:seed'].invoke
    end

    it 'fills every locale of an empty document' do
      expect { seed }.to output(/seeded/).to_stdout

      info = Admin::ProductInfo.first
      fields.each { |field| expect(info.public_send("#{field}_translations").keys).to match_array(locales) }
      expect(info.details_text_translations['ua']).to include('тканини')
    end

    it 'keeps admin edits and fills only the empty locales' do
      Admin::ProductInfo.create!(details_text_translations: { 'en' => 'My own text', 'ua' => '' })

      expect { seed }.to output(/seeded/).to_stdout

      info = Admin::ProductInfo.first
      expect(info.details_text_translations['en']).to eq('My own text')
      expect(info.details_text_translations['ua']).to include('тканини')
      expect(info.details_text_translations['ro']).to be_present
    end

    it 'is idempotent' do
      expect { seed }.to output.to_stdout
      before = Admin::ProductInfo.first.attributes.except('updated_at')
      expect { seed }.to output.to_stdout

      expect(Admin::ProductInfo.count).to eq(1)
      expect(Admin::ProductInfo.first.attributes.except('updated_at')).to eq(before)
    end
  end
end
