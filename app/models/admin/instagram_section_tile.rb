class Admin::InstagramSectionTile
  include Mongoid::Document
  include InstagramSectionTileConcern

  embedded_in :instagram_section, class_name: 'Admin::InstagramSection', inverse_of: :tiles
end
