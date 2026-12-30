# The public address of the site. Production sets SITE_URL (e.g. "https://zlata-weddingfashion.com") so that canonical
# URLs and the sitemap never use the herokuapp.com address; where it is unset (development, tests) the request's own
# base URL is used.
module SiteUrl
  VALID = %r{\Ahttps?://[^\s/]+\z}

  module_function

  def configured
    value = ENV["SITE_URL"].to_s.strip.chomp("/")
    value if value.match?(VALID)
  end

  def base(fallback)
    configured || fallback
  end

  # `www.` of the configured site: requests to it are redirected to the main host
  def www_host?(host)
    configured.present? && host == "www.#{URI(configured).host}"
  end
end
