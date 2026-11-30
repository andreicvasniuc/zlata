namespace :product_info do
  # The default texts of the product page sections. Review the ua/ru/ro copy with a native speaker.
  defaults = {
    details_text: {
      'en' => "Fabric, lining and finishing details are shown at the fitting, where you can see and feel every layer of the dress.",
      'ua' => "Деталі тканини, підкладки та оздоблення ми показуємо на примірці, де ви зможете побачити й відчути кожен шар сукні.",
      'ru' => "Детали ткани, подкладки и отделки мы показываем на примерке, где вы сможете увидеть и почувствовать каждый слой платья.",
      'ro' => "Detaliile despre țesătură, căptușeală și finisaje vi le arătăm la probă, unde puteți vedea și simți fiecare strat al rochiei."
    },
    delivery_text: {
      'en' => "Ask us about delivery, payment options and timing. We confirm everything when you book your fitting.",
      'ua' => "Запитайте нас про доставку, способи оплати та терміни. Усе це ми погоджуємо під час запису на примірку.",
      'ru' => "Спросите нас о доставке, способах оплаты и сроках. Всё это мы согласовываем при записи на примерку.",
      'ro' => "Întrebați-ne despre livrare, modalitățile de plată și termene. Confirmăm totul când vă programați la probă."
    }
  }.freeze

  desc 'Fill the default product page texts for the locales that are still empty (never overwrites admin edits)'
  task seed: :environment do
    info = Admin::ProductInfo.first_or_create

    defaults.each do |field, texts|
      current = info.public_send("#{field}_translations").to_h.transform_keys(&:to_s)
      info.public_send("#{field}_translations=", texts.merge(current.reject { |_, text| text.blank? }))
    end

    info.save!
    puts "Product info seeded (#{info.id})"
  end
end
