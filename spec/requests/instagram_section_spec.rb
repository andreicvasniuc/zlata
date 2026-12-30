require 'rails_helper'
require 'rake'

RSpec.describe 'Home page Instagram section', type: :request do
  let(:locales) { %w[en ua ru ro] }

  def stub_import_file(payload)
    path = "#{Rails.root}/public/data/en.json"
    allow(File).to receive(:exist?).and_call_original
    allow(File).to receive(:exist?).with(path).and_return(true)
    allow(File).to receive(:read).and_call_original
    allow(File).to receive(:read).with(path).and_return(payload.to_json)
  end

  def create_section(published: true)
    section = Admin::InstagramSection.create!(
      published: published,
      heading_translations: { 'en' => 'Follow us', 'ua' => 'Стежте за нами' },
      link_label_translations: { 'en' => 'Instagram', 'ua' => 'Інстаграм' }
    )
    section.tiles.build(image_url: 'https://img.example.test/1.jpg', post_url: 'https://instagram.com/p/1', alt_translations: { 'en' => 'First', 'ua' => 'Перше' })
    section.tiles.build(image_url: 'https://img.example.test/2.jpg', post_url: '', alt_translations: { 'en' => 'Second', 'ua' => 'Друге' })
    section.save!
    section
  end

  def tile_ids(section)
    section.reload.tiles.map { |tile| tile.id.to_s }
  end

  describe 'GET /api/instagram_section/show' do
    it 'returns null when no document exists yet, without creating one' do
      api_get '/api/instagram_section/show'

      expect(response).to have_http_status(:ok)
      expect(json).to eq('instagram_section' => nil)
      expect(Admin::InstagramSection.count).to eq(0)
    end

    it 'returns the published section in the requested locale, without auth' do
      create_section

      api_get '/ua/api/instagram_section/show'
      section = json['instagram_section']
      expect(section).to include('heading' => 'Стежте за нами', 'link_label' => 'Інстаграм', 'published' => true)
      expect(section['tiles'].map { |tile| tile.slice('image_url', 'post_url', 'alt') }).to eq(
        [
          { 'image_url' => 'https://img.example.test/1.jpg', 'post_url' => 'https://instagram.com/p/1', 'alt' => 'Перше' },
          { 'image_url' => 'https://img.example.test/2.jpg', 'post_url' => '', 'alt' => 'Друге' }
        ]
      )
      expect(section['tiles'].first['_id']).to match('$oid' => /\A\h{24}\z/)

      api_get '/en/api/instagram_section/show'
      expect(json['instagram_section']['tiles'].first['alt']).to eq('First')
    end

    it 'returns null for an unpublished section, so its text is never exposed' do
      create_section(published: false)

      api_get '/api/instagram_section/show'

      expect(response).to have_http_status(:ok)
      expect(json).to eq('instagram_section' => nil)
      expect(response.body).not_to include('Follow us')
    end

    it 'does not fall back to another locale' do
      create_section

      api_get '/ro/api/instagram_section/show'

      expect(json['instagram_section']['heading']).to be_nil
      expect(json['instagram_section']['tiles'].map { |tile| tile['alt'] }).to eq([ nil, nil ])
    end
  end

  describe 'admin /admin/instagram_section' do
    it 'requires a token' do
      api_get '/admin/instagram_section'
      expect(response).to have_http_status(:unauthorized)

      api_patch '/admin/instagram_section', { instagram_section: { heading: 'x' } }
      expect(response).to have_http_status(:unauthorized)
      expect(Admin::InstagramSection.count).to eq(0)
    end

    it 'GET creates the single document on first use and returns it' do
      headers = auth_headers
      api_get '/admin/instagram_section', headers: headers

      expect(response).to have_http_status(:ok)
      expect(json['_id']).to match('$oid' => /\A\h{24}\z/)

      api_get '/admin/instagram_section', headers: headers
      expect(Admin::InstagramSection.count).to eq(1)
    end

    it 'PATCH updates the texts of one locale and leaves the others alone' do
      create_section
      headers = auth_headers

      api_patch '/en/admin/instagram_section', { instagram_section: { heading: 'New heading', link_label: 'IG', published: false } }, headers: headers

      expect(response).to have_http_status(:ok)
      expect(json).to include('heading' => 'New heading', 'link_label' => 'IG', 'published' => false)
      section = Admin::InstagramSection.first
      expect(section.heading_translations).to include('en' => 'New heading', 'ua' => 'Стежте за нами')
      expect(section.link_label_translations).to include('en' => 'IG', 'ua' => 'Інстаграм')
      expect(section.published).to be(false)
    end

    it 'PATCH without tiles leaves the tiles alone' do
      section = create_section
      ids = tile_ids(section)

      api_patch '/admin/instagram_section', { instagram_section: { heading: 'Only heading' } }, headers: auth_headers

      expect(tile_ids(section)).to eq(ids)
    end

    it 'PATCH ignores unpermitted fields' do
      api_patch '/admin/instagram_section', { instagram_section: { heading: 'x', other: 'y' } }, headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(json).not_to have_key('other')
    end

    describe 'tiles' do
      let!(:section) { create_section }
      let(:headers) { auth_headers }
      let(:first_id) { section.tiles[0].id.to_s }
      let(:second_id) { section.tiles[1].id.to_s }
      let(:first_tile) { { id: first_id, image_url: 'https://img.example.test/1.jpg', post_url: 'https://instagram.com/p/1', alt: 'First' } }
      let(:second_tile) { { id: second_id, image_url: 'https://img.example.test/2.jpg', post_url: '', alt: 'Second' } }

      def patch_tiles(tiles, locale: 'en', status: :ok)
        api_patch "/#{locale}/admin/instagram_section", { instagram_section: { tiles: tiles } }, headers: headers
        expect(response).to have_http_status(status)
      end

      it 'editing the alt in ua leaves its en text unchanged' do
        patch_tiles([ first_tile.merge(alt: 'Перше тут'), second_tile.merge(alt: 'Друге') ], locale: 'ua')

        tile = Admin::InstagramSection.first.tiles.find(first_id)
        expect(tile.alt_translations).to include('en' => 'First', 'ua' => 'Перше тут')
        expect(json['tiles'].first).to include('alt' => 'Перше тут')
      end

      it 'updates the URLs for every locale' do
        patch_tiles([ first_tile.merge(image_url: 'https://img.example.test/new.jpg', post_url: ''), second_tile ], locale: 'ua')

        tile = Admin::InstagramSection.first.tiles.find(first_id)
        expect(tile.image_url).to eq('https://img.example.test/new.jpg')
        expect(tile.post_url).to eq('')
      end

      it 'adds a tile with its alt in every locale, at the end' do
        # the existing tiles come back with their ua texts, as the admin sends them
        patch_tiles([ first_tile.merge(alt: 'Перше'), second_tile.merge(alt: 'Друге'), { image_url: 'https://img.example.test/3.jpg', post_url: 'https://instagram.com/p/3', alt: 'Third' } ], locale: 'ua')

        tiles = Admin::InstagramSection.first.tiles
        expect(tiles.size).to eq(3)
        expect(tiles.last.alt_translations).to eq(locales.to_h { |locale| [ locale, 'Third' ] })
        expect(tiles.last.image_url).to eq('https://img.example.test/3.jpg')
        expect(tiles.first.alt_translations).to include('en' => 'First', 'ua' => 'Перше')
        expect(json['tiles'].last['_id']).to match('$oid' => /\A\h{24}\z/)
      end

      it 'removes the tiles that are missing from the list, in every locale' do
        patch_tiles([ second_tile ])

        expect(tile_ids(section)).to eq([ second_id ])
        expect(Admin::InstagramSection.first.tiles.first.alt_translations).to include('ua' => 'Друге')
      end

      it 'removes all the tiles with an empty list' do
        patch_tiles([])

        expect(section.reload.tiles).to be_empty
      end

      it 'reorders the tiles without losing translations' do
        patch_tiles([ second_tile, first_tile ])

        expect(tile_ids(section)).to eq([ second_id, first_id ])
        expect(section.tiles.first.alt_translations).to include('en' => 'Second', 'ua' => 'Друге')
        expect(section.tiles.last.alt_translations).to include('en' => 'First', 'ua' => 'Перше')
        expect(json['tiles'].map { |tile| tile['alt'] }).to eq(%w[Second First])
      end

      it 'treats an unknown id as a new tile' do
        patch_tiles([ { id: 'ffffffffffffffffffffffff', image_url: 'https://img.example.test/g.jpg', alt: 'Ghost' } ])

        tiles = Admin::InstagramSection.first.tiles
        expect(tiles.size).to eq(1)
        expect(tiles.first.alt_translations).to eq(locales.to_h { |locale| [ locale, 'Ghost' ] })
      end

      it 'accepts a tile without a post URL, and one without an image yet' do
        patch_tiles([ first_tile.merge(post_url: ''), { alt: 'Empty' } ])

        expect(Admin::InstagramSection.first.tiles.size).to eq(2)
      end

      [ 'javascript:alert(1)', 'ftp://img.example.test/a.jpg', '//img.example.test/a.jpg', 'not a url', 'data:image/png;base64,AAAA' ].each do |bad|
        it "rejects the image URL #{bad.inspect} with 422 and saves nothing" do
          patch_tiles([ first_tile.merge(alt: 'Changed'), second_tile.merge(image_url: bad) ], status: :unprocessable_entity)

          expect(json.keys).to include('tiles.1.image_url')
          expect(Admin::InstagramSection.first.tiles.first.alt_translations).to include('en' => 'First')
          expect(Admin::InstagramSection.first.tiles.size).to eq(2)
        end

        it "rejects the post URL #{bad.inspect} with 422 and saves nothing" do
          patch_tiles([ first_tile.merge(post_url: bad), second_tile ], status: :unprocessable_entity)

          expect(json.keys).to include('tiles.0.post_url')
          expect(Admin::InstagramSection.first.tiles.first.post_url).to eq('https://instagram.com/p/1')
        end
      end

      it 'does not save the other fields of the request when a tile is invalid' do
        api_patch '/en/admin/instagram_section', { instagram_section: { heading: 'Changed', tiles: [ first_tile.merge(image_url: 'javascript:alert(1)') ] } }, headers: headers

        expect(response).to have_http_status(:unprocessable_entity)
        expect(Admin::InstagramSection.first.heading_translations).to include('en' => 'Follow us')
      end
    end
  end

  describe 'export and import' do
    it 'round-trips instagramSection with every translation' do
      section = create_section
      ids = tile_ids(section)
      headers = auth_headers

      api_post '/admin/data/export', {}, headers: headers
      exported = json
      expect(exported['data']['instagramSection']['tiles'].first['alt']).to include('en' => 'First', 'ua' => 'Перше')

      Mongoid.purge!
      stub_import_file(exported)
      api_post '/en/admin/data/import', {}, headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(Admin::InstagramSection.count).to eq(1)
      restored = Admin::InstagramSection.first
      expect(restored.published).to be(true)
      expect(restored.heading_translations).to include('en' => 'Follow us', 'ua' => 'Стежте за нами')
      expect(restored.link_label_translations).to include('ua' => 'Інстаграм')
      expect(tile_ids(restored)).to eq(ids)
      expect(restored.tiles.last.alt_translations).to include('en' => 'Second', 'ua' => 'Друге')
      expect(restored.tiles.first.post_url).to eq('https://instagram.com/p/1')
    end

    it 'imports into an existing section: the imported tiles and their order win' do
      section = create_section
      ids = tile_ids(section)
      stub_import_file(
        data: {
          instagramSection: {
            heading: { 'en' => 'Imported' },
            tiles: [
              { _id: { '$oid' => ids[1] }, image_url: 'https://img.example.test/b.jpg', alt: { 'en' => 'B again' } },
              { _id: { '$oid' => ids[0] }, image_url: 'https://img.example.test/a.jpg', alt: { 'en' => 'A again' } }
            ]
          }
        }
      )

      api_post '/en/admin/data/import', {}, headers: auth_headers

      expect(response).to have_http_status(:ok)
      section.reload
      expect(tile_ids(section)).to eq([ ids[1], ids[0] ])
      expect(section.tiles.first.alt_translations).to eq('en' => 'B again')
      expect(section.tiles.first.image_url).to eq('https://img.example.test/b.jpg')
      expect(section.published).to be(true)
    end

    it 'exports a null instagramSection when none exists, and import skips it' do
      api_post '/admin/data/export', {}, headers: auth_headers
      expect(json['data']).to have_key('instagramSection')
      expect(json['data']['instagramSection']).to be_nil

      stub_import_file(data: { instagramSection: nil })
      api_post '/en/admin/data/import', {}, headers: auth_headers
      expect(response).to have_http_status(:ok)
      expect(Admin::InstagramSection.count).to eq(0)
    end
  end

  describe 'rake instagram_section:seed' do
    before(:all) { Rails.application.load_tasks unless Rake::Task.task_defined?('instagram_section:seed') }

    def seed
      Rake::Task['instagram_section:seed'].reenable
      Rake::Task['instagram_section:seed'].invoke
    end

    it 'creates a published section with the copy in every locale and no tiles' do
      expect { seed }.to output(/seeded/).to_stdout

      section = Admin::InstagramSection.first
      expect(section.published).to be(true)
      expect(section.heading_translations.keys).to match_array(locales)
      expect(section.link_label_translations.keys).to match_array(locales)
      expect(section.heading_translations['en']).to eq('Follow us on Instagram')
      expect(section.tiles).to be_empty
    end

    it 'keeps admin edits, fills only the empty locales and keeps an unpublish' do
      create_section(published: false)
      Admin::InstagramSection.first.update!(heading_translations: { 'en' => 'My heading', 'ua' => '' })

      expect { seed }.to output(/seeded/).to_stdout

      section = Admin::InstagramSection.first
      expect(section.published).to be(false)
      expect(section.heading_translations['en']).to eq('My heading')
      expect(section.heading_translations['ua']).to include('Стежте')
      expect(section.heading_translations['ro']).to be_present
      expect(section.tiles.size).to eq(2)
    end

    it 'publishes a section that was created empty by the admin screen' do
      Admin::InstagramSection.create!

      expect { seed }.to output(/seeded/).to_stdout

      expect(Admin::InstagramSection.first.published).to be(true)
    end

    it 'is idempotent' do
      expect { seed }.to output.to_stdout
      before = Admin::InstagramSection.first.as_document.deep_dup.except('updated_at')
      expect { seed }.to output.to_stdout

      expect(Admin::InstagramSection.count).to eq(1)
      expect(Admin::InstagramSection.first.as_document.except('updated_at')).to eq(before)
    end
  end
end
