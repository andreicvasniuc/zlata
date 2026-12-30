class Admin::InstagramSection
  include Mongoid::Document
  include InstagramSectionConcern

  embeds_many :tiles, class_name: "Admin::InstagramSectionTile", inverse_of: :instagram_section

  # Replaces the tiles with `list`, an array of `{ id:, image_url:, post_url:, alt: }` in the wanted order.
  #
  # Only the alt text of the current locale changes, the other locales keep theirs. A tile without a known `id` is new and
  # gets its alt text in every locale. Tiles that are missing from `list` are deleted. When a URL is not valid nothing is
  # saved: it returns false and `errors` says which tile and field.
  def assign_tiles(list)
    existing = tiles.index_by { |tile| tile.id.to_s }

    ordered = list.map do |attrs|
      image_url = attrs[:image_url].to_s.strip
      post_url = attrs[:post_url].to_s.strip
      alt = attrs[:alt].to_s
      tile = existing.delete(attrs[:id].to_s)

      if tile
        tile.image_url = image_url
        tile.post_url = post_url
        tile.alt = alt
      else
        tile = Admin::InstagramSectionTile.new(image_url: image_url, post_url: post_url, alt: alt)
        LocaleLooper.run { tile.alt = alt }
      end

      tile
    end

    invalid = false
    ordered.each_with_index do |tile, index|
      next if tile.valid?

      invalid = true
      # import, not add: the message stays the tile's own. add would build it by calling a method named
      # "tiles.0.image_url" on the section, which doesn't exist.
      tile.errors.each { |error| errors.import(error, attribute: :"tiles.#{index}.#{error.attribute}") }
    end
    return false if invalid

    # One atomic write of the whole array: it keeps the order, drops the missing tiles and saves the edited texts, which
    # assigning the relation does not when the same tiles come back in the same order.
    self.class.collection.update_one({ _id: id }, { "$set" => { "tiles" => ordered.map(&:as_document) } })
    reload
    true
  end
end
