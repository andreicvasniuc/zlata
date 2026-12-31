class DataProcessor
  # exported with every translation, so a backup keeps them in all the languages
  SEO_FIELDS = %w[seo_title seo_description].freeze

  def import(json)
    return { message: "Data is missing" } if json.nil? || json["data"].nil?

      # begin
      message = import_data(json["data"])
    # rescue Exception => ex
    #   message = ex.message
    # end

    { message: message }
  end

  def export
    {
      collections: export_collections,
      colors: Admin::Color.all,
      contactGroups: Admin::ContactGroup.all,
      stepsSection: export_steps_section,
      instagramSection: export_instagram_section,
      productInfo: Admin::ProductInfo.first,
      savedPage: Admin::SavedPage.first,
      sizes: Admin::Size.all,
      sliders: Admin::Slider.all,
      socialNetworkings: Admin::SocialNetworking.all
    }
  end

  private

    def import_data(data)
      import_colors(data["colors"])                         unless data["colors"].nil?
      import_sizes(data["sizes"])                           unless data["sizes"].nil?
      import_collections(data["collections"])               unless data["collections"].nil?
      import_contact_groups(data["contactGroups"])          unless data["contactGroups"].nil?
      import_sliders(data["sliders"])                       unless data["sliders"].nil?
      import_social_networkings(data["socialNetworkings"])  unless data["socialNetworkings"].nil?
      import_product_info(data["productInfo"])              unless data["productInfo"].nil?
      import_saved_page(data["savedPage"])                  unless data["savedPage"].nil?
      import_steps_section(data["stepsSection"])            unless data["stepsSection"].nil?
      import_instagram_section(data["instagramSection"])    unless data["instagramSection"].nil?
      "Import has been done successfully!"
    end

    def export_collections
      Admin::Collection.all.map do |collection|
        json = collection.as_json.merge(seo_translations(collection))
        products = collection.products.index_by { |product| product.id.to_s }
        json["products"]&.each { |product| product.merge!(seo_translations(products.fetch(product.dig("_id", "$oid")))) }
        json
      end
    end

    def seo_translations(record)
      SEO_FIELDS.index_with { |field| record.public_send("#{field}_translations") || {} }
    end

    # a restored record keeps its URL, which need not match its current name
    def restore_slug(record, imported)
      record._slugs = imported["_slugs"] if record._slugs.blank? && imported["_slugs"].present?
    end

    # A full export has every translation (a hash), which replaces the current ones; a file of one language has the text.
    def import_seo_fields(record, imported)
      SEO_FIELDS.each do |field|
        case imported[field]
        when Hash then record.public_send("#{field}_translations=", imported[field])
        when String then record.public_send("#{field}=", imported[field])
        end
      end
    end

    # Unlike most records this one is exported with every translation, so a backup restores all the languages.
    def export_steps_section
      section = Admin::StepsSection.first
      return nil if section.nil?

      {
        eyebrow: section.eyebrow_translations,
        heading: section.heading_translations,
        published: section.published,
        steps: section.steps.map do |step|
          { _id: step.id, title: step.title_translations, text: step.text_translations }
        end
      }
    end

    # The imported section is the whole section: its steps, in its order, replace the current ones.
    def import_steps_section(steps_section)
      record = Admin::StepsSection.first_or_create
      record.eyebrow_translations = steps_section["eyebrow"] || record.eyebrow_translations
      record.heading_translations = steps_section["heading"] || record.heading_translations
      record.published = steps_section["published"] unless steps_section["published"].nil?

      unless steps_section["steps"].nil?
        existing = record.steps.index_by { |step| step.id.to_s }
        record.steps = steps_section["steps"].map do |imported|
          step = existing[imported.dig("_id", "$oid").to_s] || Admin::StepsSectionStep.new
          step.id = imported["_id"]["$oid"] if step.new_record? && imported["_id"]
          step.title_translations = imported["title"] || step.title_translations
          step.text_translations = imported["text"] || step.text_translations
          step
        end
      end

      record.save
    end

    # Exported with every translation, like the steps section.
    def export_instagram_section
      section = Admin::InstagramSection.first
      return nil if section.nil?

      {
        heading: section.heading_translations,
        link_label: section.link_label_translations,
        published: section.published,
        tiles: section.tiles.map do |tile|
          { _id: tile.id, image_url: tile.image_url, post_url: tile.post_url, alt: tile.alt_translations }
        end
      }
    end

    # The imported section is the whole section: its tiles, in its order, replace the current ones.
    def import_instagram_section(instagram_section)
      record = Admin::InstagramSection.first_or_create
      record.heading_translations = instagram_section["heading"] || record.heading_translations
      record.link_label_translations = instagram_section["link_label"] || record.link_label_translations
      record.published = instagram_section["published"] unless instagram_section["published"].nil?

      unless instagram_section["tiles"].nil?
        existing = record.tiles.index_by { |tile| tile.id.to_s }
        record.tiles = instagram_section["tiles"].map do |imported|
          tile = existing[imported.dig("_id", "$oid").to_s] || Admin::InstagramSectionTile.new
          tile.id = imported["_id"]["$oid"] if tile.new_record? && imported["_id"]
          tile.image_url = imported["image_url"] || tile.image_url
          tile.post_url = imported["post_url"] || tile.post_url
          tile.alt_translations = imported["alt"] || tile.alt_translations
          tile
        end
      end

      record.save
    end

    def import_colors(colors)
      colors.each do |color|
        color["record"] = Admin::Color.find_or_create_by({ id: color["_id"]["$oid"] })
        color["record"].name = color["name"] || color["record"].name
        color["record"].save
      end
    end

    def import_sizes(sizes)
      sizes.each do |size|
        size["record"] = Admin::Size.find_or_create_by({ id: size["_id"]["$oid"] })
        size["record"].name = size["name"] || size["record"].name
        size["record"].save
      end
    end

    def import_collections(collections)
      collections.each do |collection|
        collection["record"] = Admin::Collection.find_or_create_by({ id: collection["_id"]["$oid"] })
        restore_slug(collection["record"], collection)
        collection["record"].name = collection["name"] || collection["record"].name
        collection["record"].description = collection["description"] || collection["record"].description
        import_seo_fields(collection["record"], collection)
        collection["record"].published = collection["published"] || collection["record"].published
        collection["record"].has_accessories = collection["has_accessories"] || collection["record"].has_accessories
        collection["record"].save

        unless collection["image"].nil?
          unless collection["record"].has_image?
            collection["record"].build_image({ id: collection["image"]["_id"]["$oid"] })
          end
          collection["record"].image.url = collection["image"]["url"] || collection["record"].image.url
          collection["record"].image.extension = collection["image"]["extension"] || collection["record"].image.extension
          collection["record"].image.is_cover = collection["image"]["is_cover"] || collection["record"].image.is_cover
          collection["record"].image.save
          collection["record"].save
        end

        unless collection["products"].nil?
          collection["products"].each do |product|
            productRecord = collection["record"].products.find_or_create_by({ id: product["_id"]["$oid"] })
            restore_slug(productRecord, product)
            productRecord.name = product["name"] || productRecord.name
            productRecord.description = product["description"] || productRecord.description
            import_seo_fields(productRecord, product)
            productRecord.published = product["published"] || productRecord.published
            productRecord.is_top = product["is_top"] || productRecord.is_top
            productRecord.details_text = product["details_text"] || productRecord.details_text
            productRecord.price = product["price"] || productRecord.price
            productRecord.currency = product["currency"] || productRecord.currency
            productRecord.size_ids = product["size_ids"] || productRecord.size_ids
            productRecord.color_ids = product["color_ids"] || productRecord.color_ids

            unless product["images"].nil?
              product["images"].each do |image|
                imageRecord = productRecord.images.find_or_create_by({ id: image["_id"]["$oid"] })
                imageRecord.url = image["url"] || imageRecord.url
                imageRecord.extension = image["extension"] || imageRecord.extension
                imageRecord.is_cover = image["is_cover"] || imageRecord.is_cover
                imageRecord.save
              end
            end

            productRecord.save
          end
        end

        collection["record"].save
      end
    end

    def import_contact_groups(contactGroups)
      contactGroups.each do |contactGroup|
        contactGroup["record"] = Admin::ContactGroup.find_or_create_by({ id: contactGroup["_id"]["$oid"] })
        contactGroup["record"].name = contactGroup["name"] || contactGroup["record"].name
        contactGroup["record"].css_class = contactGroup["css_class"] || contactGroup["record"].css_class
        contactGroup["record"].published = contactGroup["published"] || contactGroup["record"].published
        contactGroup["record"].save

        unless contactGroup["contacts"].nil?
          contactGroup["contacts"].each do |contact|
            contactRecord = contactGroup["record"].contacts.find_or_create_by({ id: contact["_id"]["$oid"] })
            contactRecord.name = contact["name"] || contactRecord.name
            contactRecord.published = contact["published"] || contactRecord.published
          end
        end

        contactGroup["record"].save
      end
    end

    def import_sliders(sliders)
      sliders.each do |slider|
        slider["record"] = Admin::Slider.find_or_create_by({ id: slider["_id"]["$oid"] })
        slider["record"].name = slider["name"] || slider["record"].name
        slider["record"].autoplay = slider["autoplay"] || slider["record"].autoplay
        slider["record"].published = slider["published"] || slider["record"].published
        slider["record"].save

        unless slider["slides"].nil?
          slider["slides"].each do |slide|
            slideRecord = slider["record"].slides.find_or_create_by({ id: slide["_id"]["$oid"] })
            slideRecord.title = slide["title"] || slideRecord.title
            slideRecord.link_text = slide["link_text"] || slideRecord.link_text
            slideRecord.link_url = slide["link_url"] || slideRecord.link_url
            slideRecord.published = slide["published"] || slideRecord.published
            slideRecord.save

            unless slide["image"].nil?
              unless slideRecord.has_image?
                slideRecord.build_image({ id: slide["image"]["_id"]["$oid"] })
              end
              slideRecord.image.url = slide["image"]["url"] || slideRecord.image.url
              slideRecord.image.extension = slide["image"]["extension"] || slideRecord.image.extension
              slideRecord.image.is_cover = slide["image"]["is_cover"] || slideRecord.image.is_cover
              slideRecord.image.save
              slideRecord.save
            end
          end
        end

        slider["record"].save
      end
    end

    def import_product_info(product_info)
      record = Admin::ProductInfo.first_or_create
      ProductInfoConcern::FIELDS.each do |field|
        record.public_send("#{field}=", product_info[field.to_s] || record.public_send(field))
      end
      record.save
    end

    def import_saved_page(saved_page)
      record = Admin::SavedPage.first_or_create
      SavedPageConcern::FIELDS.each do |field|
        record.public_send("#{field}=", saved_page[field.to_s] || record.public_send(field))
      end
      record.save
    end

    def import_social_networkings(socialNetworkings)
      socialNetworkings.each do |socialNetworking|
        socialNetworking["record"] = Admin::SocialNetworking.find_or_create_by({ id: socialNetworking["_id"]["$oid"] })
        socialNetworking["record"].name = socialNetworking["name"] || socialNetworking["record"].name
        socialNetworking["record"].url = socialNetworking["url"] || socialNetworking["record"].url
        socialNetworking["record"].css_class = socialNetworking["css_class"] || socialNetworking["record"].css_class
        socialNetworking["record"].published = socialNetworking["published"] || socialNetworking["record"].published
        socialNetworking["record"].save
      end
    end
end
