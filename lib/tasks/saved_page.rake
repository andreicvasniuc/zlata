namespace :saved_page do
  # The default intro of the Saved page. Review the ua/ru/ro copy with a native speaker.
  defaults = {
    intro: {
      'en' => "Dresses you saved on this device. Book a fitting to try them on in our salon.",
      'ua' => "Сукні, які ви зберегли на цьому пристрої. Запишіться на примірку, щоб приміряти їх у нашому салоні.",
      'ru' => "Платья, которые вы сохранили на этом устройстве. Запишитесь на примерку, чтобы примерить их в нашем салоне.",
      'ro' => "Rochiile pe care le-ați salvat pe acest dispozitiv. Programați-vă la o probă pentru a le încerca în salonul nostru."
    }
  }.freeze

  desc 'Fill the default Saved page intro for the locales that are still empty (never overwrites admin edits)'
  task seed: :environment do
    page = Admin::SavedPage.first_or_create

    defaults.each do |field, texts|
      current = page.public_send("#{field}_translations").to_h.transform_keys(&:to_s)
      page.public_send("#{field}_translations=", texts.merge(current.reject { |_, text| text.blank? }))
    end

    page.save!
    puts "Saved page seeded (#{page.id})"
  end
end
