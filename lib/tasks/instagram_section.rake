namespace :instagram_section do
  # The default copy of the home page section. The English is from the design, review the ua/ru/ro copy with a native speaker.
  heading = {
    'en' => 'Follow us on Instagram',
    'ua' => 'Стежте за нами в Instagram',
    'ru' => 'Следите за нами в Instagram',
    'ro' => 'Urmăriți-ne pe Instagram'
  }.freeze

  link_label = {
    'en' => 'Instagram',
    'ua' => 'Instagram',
    'ru' => 'Instagram',
    'ro' => 'Instagram'
  }.freeze

  desc 'Fill the default Instagram section for the locales that are still empty (never overwrites admin edits, adds no photos)'
  task seed: :environment do
    section = Admin::InstagramSection.first_or_create

    { heading: heading, link_label: link_label }.each do |field, texts|
      current = section.public_send("#{field}_translations").to_h.transform_keys(&:to_s)
      section.public_send("#{field}_translations=", texts.merge(current.reject { |_, text| text.blank? }))
    end

    # published only while nobody has chosen: an unpublish in the admin stays. There are no tiles: the section stays hidden
    # until the photos are added in the admin.
    section.published = true if section.published.nil?

    section.save!
    puts "Instagram section seeded (#{section.id})"
  end
end
