#!/usr/bin/env ruby
# Checks that every photo the public site shows (the photos of the published products and the home slides) still loads.
#
#   ruby script/check_images.rb [BASE_URL]
#
# BASE_URL defaults to http://localhost:3000 and may be the production site. It only sends GETs to the site's API and
# HEAD/GET requests to the photo hosts. It prints the photos that fail, the ones not on the main host (these are the
# ones to move) and the heaviest ones. The exit status is 1 when a photo fails.
#
# Uses the standard library only, so it runs in any of the project's containers.
require 'json'
require 'net/http'
require 'uri'

MAIN_HOST = 'i.ibb.co'.freeze
HEAVY_BYTES = 500 * 1024
THREADS = 8
ATTEMPTS = 3

base = URI(ARGV[0] || 'http://localhost:3000')

def api_get(base, path)
  request = Net::HTTP::Get.new(path, { 'X-Forwarded-Proto' => 'https' })
  response = Net::HTTP.start(base.host, base.port, use_ssl: base.scheme == 'https', read_timeout: 60) { |http| http.request(request) }
  JSON.parse(response.body) if response.is_a?(Net::HTTPSuccess)
end

# [[url, where it is used]]
def collect_photos(base)
  photos = []
  slider = api_get(base, '/en/api/sliders/home')&.dig('slider')
  Array(slider && slider['slides']).each do |slide|
    photos << [ slide.dig('image', 'url'), "home slide \"#{slide['title']}\"" ]
  end

  slugs = %w[dresses accessories].flat_map { |kind| Array(api_get(base, "/en/api/collections/#{kind}")&.dig('collections')) }.map { |c| c['slug'] }
  slugs.each do |slug|
    Array(api_get(base, "/en/api/collections/#{slug}")&.dig('collection', 'products')).each do |product|
      Array(product['images']).each { |image| photos << [ image['url'], "#{slug}/#{product['slug']}" ] }
    end
  end
  photos.reject { |url, _| url.to_s.empty? }
end

# A photo host may refuse HEAD or time out once, so a failed HEAD is retried as a GET, and the whole check a few times.
# Returns [status or error text, size in bytes or nil].
def probe(url)
  uri = URI(url)
  last = nil
  ATTEMPTS.times do
    [ Net::HTTP::Head, Net::HTTP::Get ].each do |verb|
      response = Net::HTTP.start(uri.host, uri.port, use_ssl: uri.scheme == 'https', open_timeout: 15, read_timeout: 30) do |http|
        request = verb.new(uri.request_uri)
        request['Range'] = 'bytes=0-0' if verb == Net::HTTP::Get
        http.request(request)
      end
      size = (response['Content-Range'].to_s[%r{/(\d+)\z}, 1] || response['Content-Length'])&.to_i
      return [ response.code.to_i, size ] if response.is_a?(Net::HTTPSuccess)

      last = [ response.code.to_i, nil ]
    end
  rescue StandardError => e
    last = [ "#{e.class}: #{e.message}", nil ]
  end
  last
end

photos = collect_photos(base)
abort "no photos found at #{base}" if photos.empty?

queue = Queue.new
photos.each { |photo| queue << photo }
results = []
lock = Mutex.new
workers = Array.new(THREADS) do
  Thread.new do
    loop do
      url, place = begin
        queue.pop(true)
      rescue ThreadError
        break
      end
      status, size = probe(url)
      lock.synchronize { results << { url: url, place: place, status: status, size: size } }
    end
  end
end
workers.each(&:join)

failed = results.reject { |r| r[:status].is_a?(Integer) && r[:status] < 400 }
off_host = results.reject { |r| URI(r[:url]).host == MAIN_HOST }
heavy = results.select { |r| r[:size].to_i > HEAVY_BYTES }.sort_by { |r| -r[:size] }

puts "#{results.size} photos checked on #{base}"
puts "\nFailing: #{failed.size}"
failed.each { |r| puts "  #{r[:status]}  #{r[:url]}  (#{r[:place]})" }
puts "\nNot on #{MAIN_HOST}: #{off_host.size}"
off_host.each { |r| puts "  #{r[:url]}  (#{r[:place]})" }
puts "\nOver #{HEAVY_BYTES / 1024} KB: #{heavy.size}"
heavy.first(20).each { |r| puts "  #{r[:size] / 1024} KB  #{r[:url]}  (#{r[:place]})" }

exit(failed.empty? ? 0 : 1)
