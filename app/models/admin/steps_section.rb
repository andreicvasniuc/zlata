class Admin::StepsSection
  include Mongoid::Document
  include StepsSectionConcern

  embeds_many :steps, class_name: 'Admin::StepsSectionStep', inverse_of: :steps_section

  # Replaces the steps with `list`, an array of `{ id:, title:, text: }` in the wanted order.
  #
  # Only the text of the current locale changes, the other locales keep their translations. A step without a known `id`
  # is new and gets its text in every locale (like name and description of other records). Steps that are missing from
  # `list` are deleted.
  def assign_steps(list)
    existing = steps.index_by { |step| step.id.to_s }

    ordered = list.map do |attrs|
      title = attrs[:title].to_s
      text = attrs[:text].to_s
      step = existing.delete(attrs[:id].to_s)

      if step
        step.title = title
        step.text = text
      else
        step = Admin::StepsSectionStep.new(title: title, text: text)
        LocaleLooper.run do
          step.title = title
          step.text = text
        end
      end

      step
    end

    # One atomic write of the whole array: it keeps the order, drops the missing steps and saves the edited texts, which
    # assigning the relation does not when the same steps come back in the same order.
    self.class.collection.update_one({ _id: id }, { '$set' => { 'steps' => ordered.map(&:as_document) } })
    reload
  end
end
