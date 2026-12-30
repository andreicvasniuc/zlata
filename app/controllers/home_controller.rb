class HomeController < ApplicationController
  # The public SPA shell with per-page meta tags; unknown collections/products answer 404
  # (the SPA shows its not-found page).
  def index
    @app_base = "/"
    @ga_measurement_id = ga_measurement_id
    @meta = PageMeta.new(request.path, base_url: SiteUrl.base(request.base_url),
                                       logo_path: helpers.vite_asset("src/app/assets/logo-black.png")).call
    # The records are read in the locale of the page, so the view renders inside it too.
    I18n.with_locale(@meta.locale) { render :index, status: @meta.status }
  end

  # The admin SPA shell.
  def admin
  end

  private

    # GA4 is on only where GA_MEASUREMENT_ID is set (production); an odd value is ignored rather than put into the page.
    def ga_measurement_id
      id = ENV["GA_MEASUREMENT_ID"].to_s.strip
      id if id.match?(/\AG-[A-Z0-9]{4,}\z/)
    end
end
