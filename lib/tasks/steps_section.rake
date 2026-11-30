namespace :steps_section do
  # The default copy of the home page section. The English is from the design, review the ua/ru/ro copy with a native speaker.
  eyebrow = {
    'en' => 'How it works',
    'ua' => 'Як це працює',
    'ru' => 'Как это работает',
    'ro' => 'Cum funcționează'
  }.freeze

  heading = {
    'en' => 'From first look to perfect fit',
    'ua' => 'Від першого погляду до ідеальної посадки',
    'ru' => 'От первого взгляда до идеальной посадки',
    'ro' => 'De la prima privire la potrivirea perfectă'
  }.freeze

  steps = [
    {
      title: {
        'en' => 'Choose online',
        'ua' => 'Оберіть онлайн',
        'ru' => 'Выберите онлайн',
        'ro' => 'Alegeți online'
      },
      text: {
        'en' => 'Browse the collections and save the dresses you love.',
        'ua' => 'Перегляньте колекції та збережіть сукні, які вам сподобалися.',
        'ru' => 'Посмотрите коллекции и сохраните платья, которые вам понравились.',
        'ro' => 'Răsfoiți colecțiile și salvați rochiile care vă plac.'
      }
    },
    {
      title: {
        'en' => 'Book a fitting',
        'ua' => 'Запишіться на примірку',
        'ru' => 'Запишитесь на примерку',
        'ro' => 'Programați o probă'
      },
      text: {
        'en' => 'Choose a convenient time and bring someone close to you.',
        'ua' => 'Оберіть зручний час і приходьте з близькою людиною.',
        'ru' => 'Выберите удобное время и приходите с близким человеком.',
        'ro' => 'Alegeți o oră convenabilă și veniți cu cineva drag.'
      }
    },
    {
      title: {
        'en' => 'Try on in the salon',
        'ua' => 'Приміряйте в салоні',
        'ru' => 'Примерьте в салоне',
        'ro' => 'Probați în salon'
      },
      text: {
        'en' => "We'll help you find the silhouette that feels like you.",
        'ua' => 'Ми допоможемо знайти силует, у якому ви почуватиметеся собою.',
        'ru' => 'Мы поможем найти силуэт, в котором вы почувствуете себя собой.',
        'ro' => 'Vă ajutăm să găsiți silueta în care vă regăsiți.'
      }
    },
    {
      title: {
        'en' => 'Tailored to you',
        'ua' => 'Підгонка під вас',
        'ru' => 'Подгонка под вас',
        'ro' => 'Ajustată pentru dumneavoastră'
      },
      text: {
        'en' => 'We adjust the dress to your measurements, ready for the big day.',
        'ua' => 'Ми підганяємо сукню за вашими мірками, щоб вона була готова до великого дня.',
        'ru' => 'Мы подгоняем платье по вашим меркам, чтобы оно было готово к важному дню.',
        'ro' => 'Ajustăm rochia după măsurile dumneavoastră, gata pentru ziua cea mare.'
      }
    }
  ].freeze

  desc 'Fill the default steps section ("How it works") for the locales that are still empty (never overwrites admin edits)'
  task seed: :environment do
    section = Admin::StepsSection.first_or_create

    { eyebrow: eyebrow, heading: heading }.each do |field, texts|
      current = section.public_send("#{field}_translations").to_h.transform_keys(&:to_s)
      section.public_send("#{field}_translations=", texts.merge(current.reject { |_, text| text.blank? }))
    end

    # published only while nobody has chosen: an unpublish in the admin stays
    section.published = true if section.published.nil?

    if section.steps.empty?
      steps.each { |step| section.steps.build(title_translations: step[:title], text_translations: step[:text]) }
    end

    section.save!
    puts "Steps section seeded (#{section.id})"
  end
end
