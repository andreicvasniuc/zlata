require 'rails_helper'

# The page titles of Rails (config/locales/seo.*.yml, `seo.templates`) must be the ones the app sets when it takes over
# (`SEO_*_TITLE` in client/src/shared/locales/app/*.json), or the title would change once the app has loaded.
RSpec.describe 'Texts of the page titles' do
  client_locales = Rails.root.join('client/src/shared/locales/app')

  %w[en ua ru ro].each do |locale|
    it "match the app's titles in #{locale}" do
      skip 'the client sources are not in this environment' unless client_locales.exist?

      app = JSON.parse(client_locales.join("#{locale}.json").read)
      titles = I18n.t('seo.templates', locale: locale).select { |key, _| key.to_s.end_with?('_title') }

      expect(titles).not_to be_empty
      titles.each do |key, text|
        expect(app.fetch("SEO_#{key.to_s.upcase}").gsub("{'|'}", '|')).to eq(text.gsub(/%\{(\w+)\}/, '{\1}')), "#{locale}: #{key}"
      end
    end
  end

  it 'exist in every language, with the same placeholders' do
    templates = I18n.t('seo.templates', locale: :en)

    %w[ua ru ro].each do |locale|
      other = I18n.t('seo.templates', locale: locale)

      expect(other.keys).to match_array(templates.keys)
      templates.each { |key, text| expect(other[key].scan(/%\{\w+\}/).sort).to eq(text.scan(/%\{\w+\}/).sort), "#{locale}: #{key}" }
    end
  end
end
