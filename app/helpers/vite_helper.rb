# Renders the tags for a Vite entry (`admin`, `app`) from public/build/.vite/manifest.json,
# which `pnpm build` writes and which is committed together with the build output.
module ViteHelper
  MANIFEST_PATH = Rails.public_path.join("build", ".vite", "manifest.json")
  BASE_PATH = "/build/"

  class MissingEntry < StandardError; end

  # Read once per process in production (the build is committed, so it never changes while running).
  def self.manifest
    return read_manifest if Rails.env.local?

    @manifest ||= read_manifest
  end

  def self.read_manifest
    JSON.parse(File.read(MANIFEST_PATH))
  rescue Errno::ENOENT
    raise MissingEntry, "#{MANIFEST_PATH} not found; run `pnpm build` in client/"
  end

  # `views`: more chunks of the build that the page needs at once (paths in client/, e.g. "src/app/views/HomeView.vue").
  # Their styles load with the page and their scripts are preloaded, so content that Rails rendered looks right
  # before the app has fetched them.
  def vite_tags(entry, views: [])
    manifest = ViteHelper.manifest
    record = manifest.values.find { |item| item["isEntry"] && item["name"] == entry }
    raise MissingEntry, "No Vite entry '#{entry}' in #{MANIFEST_PATH}; run `pnpm build` in client/" unless record

    chunks = vite_chunks(manifest, record)
    views.each do |source|
      view = manifest[source] or raise MissingEntry, "No Vite chunk '#{source}' in #{MANIFEST_PATH}; run `pnpm build` in client/"
      vite_chunks(manifest, view, chunks)
    end
    stylesheets = chunks.flat_map { |chunk| chunk.fetch("css", []) }.uniq
    preloads = (chunks - [ record ]).map { |chunk| chunk.fetch("file") }

    safe_join(
      stylesheets.map { |file| tag.link(rel: "stylesheet", href: vite_path(file)) } +
      [ tag.script("", src: vite_path(record.fetch("file")), type: "module", crossorigin: "anonymous") ] +
      preloads.map { |file| tag.link(rel: "modulepreload", href: vite_path(file), crossorigin: "anonymous") },
      "\n"
    )
  end

  # URL of a file that the build processed (an image imported by the app), by its path in client/, e.g.
  # "src/app/assets/logo-black.png".
  def vite_asset(source)
    record = ViteHelper.manifest[source]
    raise MissingEntry, "No Vite asset '#{source}' in #{MANIFEST_PATH}; run `pnpm build` in client/" unless record

    vite_path(record.fetch("file"))
  end

  private

    def vite_path(file)
      "#{BASE_PATH}#{file}"
    end

    # The entry chunk plus everything it imports statically (shared chunks carry the CSS).
    # Imported chunks come before the importer so base/shared CSS (@shared/styles/theme.css)
    # loads before the entry's own overrides (site.css).
    def vite_chunks(manifest, record, seen = [])
      return seen if seen.include?(record)

      seen << record
      record.fetch("imports", []).each { |key| vite_chunks(manifest, manifest.fetch(key), seen) }
      seen.delete(record)
      seen << record
    end
end
