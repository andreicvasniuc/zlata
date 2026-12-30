require 'rails_helper'

# The same labels as client/src/shared/format/price.ts gives (Intl, narrow currency symbols, whole numbers).
RSpec.describe PriceLabel do
  it 'puts the symbol first in English' do
    expect(described_class.call(1200, 'EUR', 'en')).to eq('from €1,200')
    expect(described_class.call(900, 'UAH', :en)).to eq('from ₴900')
  end

  it 'puts the symbol last in Ukrainian and Russian, with no-break spaces' do
    expect(described_class.call(1200, 'EUR', 'ua')).to eq("від 1\u00A0200\u00A0€")
    expect(described_class.call(12_000, 'USD', 'ru')).to eq("от 12\u00A0000\u00A0$")
  end

  it 'groups thousands with a dot in Romanian' do
    expect(described_class.call(1200, 'EUR', 'ro')).to eq("de la 1.200\u00A0€")
    expect(described_class.call(900, 'EUR', 'ro')).to eq("de la 900\u00A0€")
  end

  it 'has no label without a price or a currency' do
    expect(described_class.call(nil, 'EUR', 'en')).to be_nil
    expect(described_class.call(0, 'EUR', 'en')).to be_nil
    expect(described_class.call(100, nil, 'en')).to be_nil
  end
end
