require 'rails_helper'

# The page content that Rails renders (config/locales/shell.*.yml) must say what the app says
# (client/src/shared/locales/app/*.json), because the app replaces it once it has loaded.
RSpec.describe 'Texts of the server-rendered content' do
  client_locales = Rails.root.join('client/src/shared/locales/app')

  %w[en ua ru ro].each do |locale|
    it "match the app's texts in #{locale}" do
      skip 'the client sources are not in this environment' unless client_locales.exist?

      app = JSON.parse(client_locales.join("#{locale}.json").read)
      shell = I18n.t('shell', locale: locale)

      expect(shell).not_to be_empty
      shell.each do |key, text|
        expect(text.gsub(/%\{(\w+)\}/, '{\1}')).to eq(app.fetch(key.to_s.upcase)), "#{locale}: #{key}"
      end
    end
  end

  it 'exist in every language' do
    keys = I18n.t('shell', locale: :en).keys

    %w[ua ru ro].each { |locale| expect(I18n.t('shell', locale: locale).keys).to match_array(keys) }
  end
end
