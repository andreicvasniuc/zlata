require 'rails_helper'
require 'rake'

RSpec.describe 'Saved page intro', type: :request do
  let(:locales) { %w[en ua ru ro] }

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

  describe 'GET /api/saved_page/show' do
    it 'returns an empty intro when no document exists yet, without creating one' do
      api_get '/api/saved_page/show'

      expect(response).to have_http_status(:ok)
      expect(json['saved_page']).to include('intro' => nil)
      expect(Admin::SavedPage.count).to eq(0)
    end

    it 'returns the intro of the requested locale, without auth' do
      Admin::SavedPage.create!(intro_translations: { 'en' => 'Saved', 'ua' => 'Збережені' })

      api_get '/ua/api/saved_page/show'
      expect(json['saved_page']['intro']).to eq('Збережені')

      api_get '/en/api/saved_page/show'
      expect(json['saved_page']['intro']).to eq('Saved')
    end

    it 'does not fall back to another locale when fallbacks are on' do
      Admin::SavedPage.create!(intro_translations: { 'en' => 'Saved' })

      with_i18n_fallbacks do
        api_get '/ua/api/saved_page/show'
      end

      expect(json['saved_page']['intro']).to be_nil
    end
  end

  describe 'admin /admin/saved_page' do
    it 'requires a token' do
      api_get '/admin/saved_page'
      expect(response).to have_http_status(:unauthorized)

      api_patch '/admin/saved_page', { saved_page: { intro: 'x' } }
      expect(response).to have_http_status(:unauthorized)
      expect(Admin::SavedPage.count).to eq(0)
    end

    it 'GET creates the single document on first use and returns it' do
      headers = auth_headers
      api_get '/admin/saved_page', headers: headers

      expect(response).to have_http_status(:ok)
      expect(json['_id']).to match('$oid' => /\A\h{24}\z/)

      api_get '/admin/saved_page', headers: headers
      expect(Admin::SavedPage.count).to eq(1)
    end

    it 'PATCH updates one locale and leaves the others alone' do
      headers = auth_headers
      api_patch '/en/admin/saved_page', { saved_page: { intro: 'Saved' } }, headers: headers
      api_patch '/ua/admin/saved_page', { saved_page: { intro: 'Збережені' } }, headers: headers

      expect(response).to have_http_status(:ok)
      expect(json).to include('intro' => 'Збережені')
      expect(Admin::SavedPage.first.intro_translations).to include('en' => 'Saved', 'ua' => 'Збережені')
    end

    it 'PATCH ignores unpermitted fields' do
      api_patch '/admin/saved_page', { saved_page: { intro: 'Saved', other: 'y' } }, headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(json).not_to have_key('other')
    end
  end

  describe 'export and import' do
    it 'round-trips savedPage' do
      Admin::SavedPage.create!(intro: 'Saved on this device')

      api_post '/admin/data/export', {}, headers: auth_headers
      exported = json
      expect(exported['data']['savedPage']).to include('intro' => 'Saved on this device')

      Mongoid.purge!
      stub_import_file(exported)
      api_post '/en/admin/data/import', {}, headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(Admin::SavedPage.count).to eq(1)
      expect(Admin::SavedPage.first).to have_attributes(intro: 'Saved on this device')
    end

    it 'exports a null savedPage when none exists, and import skips it' do
      api_post '/admin/data/export', {}, headers: auth_headers
      expect(json['data']).to have_key('savedPage')
      expect(json['data']['savedPage']).to be_nil

      stub_import_file(data: { savedPage: nil })
      api_post '/en/admin/data/import', {}, headers: auth_headers
      expect(response).to have_http_status(:ok)
      expect(Admin::SavedPage.count).to eq(0)
    end
  end

  describe 'rake saved_page:seed' do
    before(:all) { Rails.application.load_tasks unless Rake::Task.task_defined?('saved_page:seed') }

    def seed
      Rake::Task['saved_page:seed'].reenable
      Rake::Task['saved_page:seed'].invoke
    end

    it 'fills every locale of an empty document' do
      expect { seed }.to output(/seeded/).to_stdout

      page = Admin::SavedPage.first
      expect(page.intro_translations.keys).to match_array(locales)
      expect(page.intro_translations['ua']).to include('примірку')
    end

    it 'keeps admin edits and fills only the empty locales' do
      Admin::SavedPage.create!(intro_translations: { 'en' => 'My own text', 'ua' => '' })

      expect { seed }.to output(/seeded/).to_stdout

      page = Admin::SavedPage.first
      expect(page.intro_translations['en']).to eq('My own text')
      expect(page.intro_translations['ua']).to include('примірку')
      expect(page.intro_translations['ro']).to be_present
    end

    it 'is idempotent' do
      expect { seed }.to output.to_stdout
      before = Admin::SavedPage.first.attributes.except('updated_at')
      expect { seed }.to output.to_stdout

      expect(Admin::SavedPage.count).to eq(1)
      expect(Admin::SavedPage.first.attributes.except('updated_at')).to eq(before)
    end
  end
end
