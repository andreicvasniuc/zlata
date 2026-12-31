# Builds records the way the admin does (Admin:: models), so localized fields exist for all locales.
module DataHelpers
  def create_collection(name = 'Spring', **attrs)
    Admin::Collection.create!({ name: name, description: "About #{name}", published: true }.merge(attrs))
  end

  def create_product(collection, name = 'Dress', **attrs)
    collection.products.create!({ name: name, description: "About #{name}", published: true }.merge(attrs))
  end

  def create_image(parent, url = 'https://img.example.test/a.jpg', **attrs)
    parent.images.create!({ url: url }.merge(attrs))
  end

  # every translation of a localized field, e.g. { 'en' => 'Spring' }
  def translations(record, field)
    record.public_send("#{field}_translations").transform_keys(&:to_s)
  end
end

RSpec.configure { |config| config.include DataHelpers, type: :request }
