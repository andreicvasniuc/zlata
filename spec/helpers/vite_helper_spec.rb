require 'rails_helper'

RSpec.describe ViteHelper, type: :helper do
  describe '#vite_tags' do
    it 'renders the stylesheet, entry script and preloads of the committed build' do
      html = helper.vite_tags('admin')

      expect(html).to match(%r{<link rel="stylesheet" href="/build/assets/[^"]+\.css"})
      expect(html).to match(%r{<script src="/build/assets/admin-[^"]+\.js" type="module" crossorigin="anonymous"></script>})
      expect(html).to match(%r{<link rel="modulepreload" href="/build/assets/[^"]+\.js"})
    end

    it 'loads shared stylesheets before the entry stylesheet so entry overrides win' do
      html = helper.vite_tags('app')
      hrefs = html.scan(%r{<link rel="stylesheet" href="([^"]+)"}).flatten

      expect(hrefs.length).to be >= 2
      expect(hrefs.last).to match(%r{\A/build/assets/app-[^"]+\.css\z})
    end

    it 'fails loudly for an unknown entry' do
      expect { helper.vite_tags('nope') }.to raise_error(ViteHelper::MissingEntry, /nope/)
    end

    it 'adds the styles and preloads of the chunks a page needs at once, after the entry stylesheet' do
      plain = helper.vite_tags('app').scan(%r{<link rel="stylesheet" href="([^"]+)"}).flatten
      html = helper.vite_tags('app', views: [ 'src/app/layouts/AppLayout.vue', 'src/app/views/ProductView.vue' ])
      hrefs = html.scan(%r{<link rel="stylesheet" href="([^"]+)"}).flatten

      expect(hrefs.first(plain.length)).to eq(plain)
      expect(hrefs).to include(match(%r{/ProductView-[^"]+\.css\z}), match(%r{/AppLayout-[^"]+\.css\z}))
      expect(html).to match(%r{<link rel="modulepreload" href="/build/assets/ProductView-[^"]+\.js"})
      expect(html.scan('<script src=').length).to eq(1)
    end

    it 'fails loudly for an unknown chunk' do
      expect { helper.vite_tags('app', views: [ 'src/app/views/Nope.vue' ]) }.to raise_error(ViteHelper::MissingEntry, /Nope/)
    end
  end

  describe '#vite_asset' do
    it 'gives the URL of an imported file' do
      expect(helper.vite_asset('src/app/assets/logo-black.png')).to match(%r{\A/build/assets/logo-black-[^/]+\.png\z})
    end

    it 'fails loudly for an unknown file' do
      expect { helper.vite_asset('src/nope.png') }.to raise_error(ViteHelper::MissingEntry, /nope/)
    end
  end

  # Guards against committing source changes without the matching `pnpm build` output.
  describe 'the committed build' do
    it 'has every file the manifest points to' do
      manifest = ViteHelper.manifest
      files = manifest.values.flat_map { |item| [ item['file'], *item['css'], *item['assets'] ] }.compact.uniq

      expect(files).not_to be_empty
      missing = files.reject { |file| Rails.public_path.join('build', file).exist? }
      expect(missing).to be_empty
    end
  end
end
