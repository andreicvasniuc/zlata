# "from 1 200 €": the price of a product the way the app shows it (client/src/shared/format/price.ts, Intl number
# format of the language). Only the languages and currencies of the site are covered.
module PriceLabel
  SYMBOLS = { "EUR" => "€", "USD" => "$", "UAH" => "₴" }.freeze
  NBSP = "\u00A0".freeze

  module_function

  # nil when the product has no price
  def call(price, currency, locale = I18n.locale)
    return if price.blank? || price.to_i <= 0 || currency.blank?

    "#{I18n.t('shell.price_from', locale: locale)} #{money(price.to_i, currency, locale.to_s)}"
  end

  # English puts the symbol first ("€1,200"); the others put it last, after a no-break space
  def money(amount, currency, locale)
    symbol = SYMBOLS.fetch(currency, currency)
    case locale
    when "en" then "#{symbol}#{group(amount, ',')}"
    when "ro" then "#{group(amount, '.')}#{NBSP}#{symbol}"
    else "#{group(amount, NBSP)}#{NBSP}#{symbol}"
    end
  end

  def group(amount, separator)
    amount.to_s.reverse.scan(/\d{1,3}/).join(separator).reverse
  end
end
