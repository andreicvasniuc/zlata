class InstagramSection
  include Mongoid::Document
  include InstagramSectionConcern

  embeds_many :tiles, class_name: 'InstagramSectionTile', inverse_of: :instagram_section
end
