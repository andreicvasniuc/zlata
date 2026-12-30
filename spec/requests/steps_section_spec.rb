require 'rails_helper'
require 'rake'

RSpec.describe 'Home page steps section', type: :request do
  let(:locales) { %w[en ua ru ro] }

  def stub_import_file(payload)
    path = "#{Rails.root}/public/data/en.json"
    allow(File).to receive(:exist?).and_call_original
    allow(File).to receive(:exist?).with(path).and_return(true)
    allow(File).to receive(:read).and_call_original
    allow(File).to receive(:read).with(path).and_return(payload.to_json)
  end

  def create_section(published: true)
    section = Admin::StepsSection.create!(
      published: published,
      eyebrow_translations: { 'en' => 'How it works', 'ua' => 'Як це працює' },
      heading_translations: { 'en' => 'Heading', 'ua' => 'Заголовок' }
    )
    section.steps.build(title_translations: { 'en' => 'Choose', 'ua' => 'Оберіть' }, text_translations: { 'en' => 'Browse', 'ua' => 'Перегляньте' })
    section.steps.build(title_translations: { 'en' => 'Book', 'ua' => 'Запишіться' }, text_translations: { 'en' => 'Pick a time', 'ua' => 'Оберіть час' })
    section.save!
    section
  end

  def step_ids(section)
    section.reload.steps.map { |step| step.id.to_s }
  end

  describe 'GET /api/steps_section/show' do
    it 'returns null when no document exists yet, without creating one' do
      api_get '/api/steps_section/show'

      expect(response).to have_http_status(:ok)
      expect(json).to eq('steps_section' => nil)
      expect(Admin::StepsSection.count).to eq(0)
    end

    it 'returns the published section in the requested locale, without auth' do
      create_section

      api_get '/ua/api/steps_section/show'
      section = json['steps_section']
      expect(section).to include('eyebrow' => 'Як це працює', 'heading' => 'Заголовок', 'published' => true)
      expect(section['steps'].map { |step| step.slice('title', 'text') }).to eq(
        [ { 'title' => 'Оберіть', 'text' => 'Перегляньте' }, { 'title' => 'Запишіться', 'text' => 'Оберіть час' } ]
      )
      expect(section['steps'].first['_id']).to match('$oid' => /\A\h{24}\z/)

      api_get '/en/api/steps_section/show'
      expect(json['steps_section']['steps'].first['title']).to eq('Choose')
    end

    it 'returns null for an unpublished section, so its text is never exposed' do
      create_section(published: false)

      api_get '/api/steps_section/show'

      expect(response).to have_http_status(:ok)
      expect(json).to eq('steps_section' => nil)
      expect(response.body).not_to include('Choose')
    end

    it 'does not fall back to another locale' do
      create_section

      api_get '/ro/api/steps_section/show'

      expect(json['steps_section']['eyebrow']).to be_nil
      expect(json['steps_section']['steps'].map { |step| step['title'] }).to eq([ nil, nil ])
    end
  end

  describe 'admin /admin/steps_section' do
    it 'requires a token' do
      api_get '/admin/steps_section'
      expect(response).to have_http_status(:unauthorized)

      api_patch '/admin/steps_section', { steps_section: { heading: 'x' } }
      expect(response).to have_http_status(:unauthorized)
      expect(Admin::StepsSection.count).to eq(0)
    end

    it 'GET creates the single document on first use and returns it' do
      headers = auth_headers
      api_get '/admin/steps_section', headers: headers

      expect(response).to have_http_status(:ok)
      expect(json['_id']).to match('$oid' => /\A\h{24}\z/)

      api_get '/admin/steps_section', headers: headers
      expect(Admin::StepsSection.count).to eq(1)
    end

    it 'PATCH updates the texts of one locale and leaves the others alone' do
      create_section
      headers = auth_headers

      api_patch '/en/admin/steps_section', { steps_section: { eyebrow: 'Process', heading: 'New heading', published: false } }, headers: headers

      expect(response).to have_http_status(:ok)
      expect(json).to include('eyebrow' => 'Process', 'heading' => 'New heading', 'published' => false)
      section = Admin::StepsSection.first
      expect(section.eyebrow_translations).to include('en' => 'Process', 'ua' => 'Як це працює')
      expect(section.heading_translations).to include('en' => 'New heading', 'ua' => 'Заголовок')
      expect(section.published).to be(false)
    end

    it 'PATCH without steps leaves the steps alone' do
      section = create_section
      ids = step_ids(section)

      api_patch '/admin/steps_section', { steps_section: { heading: 'Only heading' } }, headers: auth_headers

      expect(step_ids(section)).to eq(ids)
    end

    it 'PATCH ignores unpermitted fields' do
      api_patch '/admin/steps_section', { steps_section: { heading: 'x', other: 'y' } }, headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(json).not_to have_key('other')
    end

    describe 'steps' do
      let!(:section) { create_section }
      let(:headers) { auth_headers }
      let(:first_id) { section.steps[0].id.to_s }
      let(:second_id) { section.steps[1].id.to_s }

      def patch_steps(steps, locale: 'en')
        api_patch "/#{locale}/admin/steps_section", { steps_section: { steps: steps } }, headers: headers
        expect(response).to have_http_status(:ok)
      end

      it 'editing a step in ua leaves its en text unchanged' do
        patch_steps([ { id: first_id, title: 'Оберіть тут', text: 'Нове' }, { id: second_id, title: 'Запишіться', text: 'Оберіть час' } ], locale: 'ua')

        step = Admin::StepsSection.first.steps.find(first_id)
        expect(step.title_translations).to include('en' => 'Choose', 'ua' => 'Оберіть тут')
        expect(step.text_translations).to include('en' => 'Browse', 'ua' => 'Нове')
        expect(json['steps'].first).to include('title' => 'Оберіть тут', 'text' => 'Нове')
      end

      it 'adds a step with its text in every locale, at the end' do
        patch_steps([ { id: first_id, title: 'Оберіть', text: 'Перегляньте' }, { id: second_id, title: 'Запишіться', text: 'Оберіть час' }, { title: 'Try on', text: "Line one\nLine two" } ], locale: 'ua')

        steps = Admin::StepsSection.first.steps
        expect(steps.size).to eq(3)
        expect(steps.last.title_translations).to eq(locales.to_h { |locale| [ locale, 'Try on' ] })
        expect(steps.last.text_translations).to eq(locales.to_h { |locale| [ locale, "Line one\nLine two" ] })
        expect(steps.first.title_translations).to include('en' => 'Choose', 'ua' => 'Оберіть')
        expect(json['steps'].last['_id']).to match('$oid' => /\A\h{24}\z/)
      end

      it 'removes the steps that are missing from the list, in every locale' do
        patch_steps([ { id: second_id, title: 'Book', text: 'Pick a time' } ])

        expect(step_ids(section)).to eq([ second_id ])
        expect(Admin::StepsSection.first.steps.first.title_translations).to include('ua' => 'Запишіться')
      end

      it 'removes all the steps with an empty list' do
        patch_steps([])

        expect(section.reload.steps).to be_empty
      end

      it 'reorders the steps without losing translations' do
        patch_steps([ { id: second_id, title: 'Book', text: 'Pick a time' }, { id: first_id, title: 'Choose', text: 'Browse' } ])

        expect(step_ids(section)).to eq([ second_id, first_id ])
        expect(section.steps.first.title_translations).to include('en' => 'Book', 'ua' => 'Запишіться')
        expect(section.steps.last.text_translations).to include('en' => 'Browse', 'ua' => 'Перегляньте')
        expect(json['steps'].map { |step| step['title'] }).to eq(%w[Book Choose])
      end

      it 'treats an unknown id as a new step' do
        patch_steps([ { id: 'ffffffffffffffffffffffff', title: 'Ghost', text: 'Boo' } ])

        steps = Admin::StepsSection.first.steps
        expect(steps.size).to eq(1)
        expect(steps.first.title_translations).to eq(locales.to_h { |locale| [ locale, 'Ghost' ] })
      end
    end
  end

  describe 'export and import' do
    it 'round-trips stepsSection with every translation' do
      section = create_section
      ids = step_ids(section)
      headers = auth_headers

      api_post '/admin/data/export', {}, headers: headers
      exported = json
      expect(exported['data']['stepsSection']['steps'].first['title']).to include('en' => 'Choose', 'ua' => 'Оберіть')

      Mongoid.purge!
      stub_import_file(exported)
      api_post '/en/admin/data/import', {}, headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(Admin::StepsSection.count).to eq(1)
      restored = Admin::StepsSection.first
      expect(restored.published).to be(true)
      expect(restored.eyebrow_translations).to include('en' => 'How it works', 'ua' => 'Як це працює')
      expect(step_ids(restored)).to eq(ids)
      expect(restored.steps.last.text_translations).to include('en' => 'Pick a time', 'ua' => 'Оберіть час')
    end

    it 'imports into an existing section: the imported steps and their order win' do
      section = create_section
      ids = step_ids(section)
      stub_import_file(
        data: {
          stepsSection: {
            heading: { 'en' => 'Imported' },
            steps: [
              { _id: { '$oid' => ids[1] }, title: { 'en' => 'Book again' }, text: { 'en' => 'x' } },
              { _id: { '$oid' => ids[0] }, title: { 'en' => 'Choose again' }, text: { 'en' => 'y' } }
            ]
          }
        }
      )

      api_post '/en/admin/data/import', {}, headers: auth_headers

      expect(response).to have_http_status(:ok)
      section.reload
      expect(step_ids(section)).to eq([ ids[1], ids[0] ])
      expect(section.steps.first.title_translations).to eq('en' => 'Book again')
      expect(section.published).to be(true)
    end

    it 'exports a null stepsSection when none exists, and import skips it' do
      api_post '/admin/data/export', {}, headers: auth_headers
      expect(json['data']).to have_key('stepsSection')
      expect(json['data']['stepsSection']).to be_nil

      stub_import_file(data: { stepsSection: nil })
      api_post '/en/admin/data/import', {}, headers: auth_headers
      expect(response).to have_http_status(:ok)
      expect(Admin::StepsSection.count).to eq(0)
    end
  end

  describe 'rake steps_section:seed' do
    before(:all) { Rails.application.load_tasks unless Rake::Task.task_defined?('steps_section:seed') }

    def seed
      Rake::Task['steps_section:seed'].reenable
      Rake::Task['steps_section:seed'].invoke
    end

    it 'creates a published section with 4 steps in every locale' do
      expect { seed }.to output(/seeded/).to_stdout

      section = Admin::StepsSection.first
      expect(section.published).to be(true)
      expect(section.eyebrow_translations.keys).to match_array(locales)
      expect(section.heading_translations.keys).to match_array(locales)
      expect(section.steps.size).to eq(4)
      section.steps.each do |step|
        expect(step.title_translations.keys).to match_array(locales)
        expect(step.text_translations.keys).to match_array(locales)
      end
      expect(section.steps.first.title_translations['en']).to eq('Choose online')
    end

    it 'keeps admin edits, fills only the empty locales and keeps an unpublish' do
      create_section(published: false)
      Admin::StepsSection.first.update!(heading_translations: { 'en' => 'My heading', 'ua' => '' })

      expect { seed }.to output(/seeded/).to_stdout

      section = Admin::StepsSection.first
      expect(section.published).to be(false)
      expect(section.heading_translations['en']).to eq('My heading')
      expect(section.heading_translations['ua']).to include('першого погляду')
      expect(section.heading_translations['ro']).to be_present
      expect(section.steps.size).to eq(2)
    end

    it 'publishes a section that was created empty by the admin screen' do
      Admin::StepsSection.create!

      expect { seed }.to output(/seeded/).to_stdout

      expect(Admin::StepsSection.first.published).to be(true)
      expect(Admin::StepsSection.first.steps.size).to eq(4)
    end

    it 'is idempotent' do
      expect { seed }.to output.to_stdout
      before = Admin::StepsSection.first.as_document.deep_dup.except('updated_at')
      expect { seed }.to output.to_stdout

      expect(Admin::StepsSection.count).to eq(1)
      expect(Admin::StepsSection.first.as_document.except('updated_at')).to eq(before)
    end
  end
end
