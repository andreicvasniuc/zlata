# SEO improvement plan: zlata-weddingfashion.com

_Created: 2026-12-29. Based on the code at `fcb059f` and checks of the live site on the same day._

**Goal:** make the catalog readable for search engines and relevant to what brides search for.

**Audience, in order:** brides in Ukraine, brides in Romania/Moldova, international brides (English). Russian pages stay but aren't a priority.

## Decisions

| Topic | Decision |
|---|---|
| Rendering | Rails renders the page content inside `#app`; Vue takes over on load. No Node on Heroku |
| URLs | Unchanged. Only the language codes given to search engines are fixed |
| Texts | AI drafts, reviewed by a person before import |
| Photos | Stay on the current external hosting |
| 2017–2021 collections | Stay published: they are still sold |
| Measurement | Google Search Console and Google Analytics 4 |
| Salon and fitting texts | Stay as they are: there is a showroom for fittings |
| Local SEO | Not included for now (see "Possible later") |

## Current state

- Before Phase 2 the server sent meta tags and an empty `<div id="app"></div>`, so all headings, text, links and images needed JavaScript. Since Phase 2, Rails renders the content of the main pages inside `#app` (see below).
- `PageMeta` provides titles, descriptions, canonical, hreflang, Open Graph, JSON-LD (`Organization`, `WebSite`, `BreadcrumbList`, and `Product` for priced items) and real 404s. `/sitemap.xml` works.
- 255 published products in 12 collections. Products with a real description (over 30 characters): Ukrainian 12, English 2, Romanian 2, Russian 66. Products with a price: 12.
- Most collection names are in English in every language, and some are awkward inside a title (`COLLECTION ''SHINE''`, `WEDDING DRESSES 2021`). Before Phase 3, product titles were only a name, e.g. "Diana | Zlata весільна мода".
- 849 product photos: 841 on `i.ibb.co`, 8 on `pp.userapi.com` (VK). Many sampled files were 400 KB–1.3 MB. Several requests timed out from the test machine, including both VK photos tried; some i.ibb.co photos loaded on a retry.
- No analytics code in the repo at the time of writing (added in Phase 0). Two web searches didn't return the site; Search Console is needed for the real picture.

## Phase 0: Measure first

**Google Search Console** shows indexed pages, search queries and clicks. It needs no code.

- [x] Verify `https://zlata-weddingfashion.com/` as a URL-prefix property with the HTML file in `public/` (keep the file). A DNS TXT record isn't possible: the DNS provider refuses a TXT record on `@` while the Heroku CNAME is there
- [x] Submit `https://zlata-weddingfashion.com/sitemap.xml` (status "Success", 272 pages discovered)
- [ ] ~~Export a baseline before Phase 1 is released~~ Skipped: all phases are released together, so there is no "before" period

**Google Analytics 4** shows what visitors do on the site.

- [x] Create a GA4 property and a web data stream (`G-TLEK54FN0Z`)
- [x] Link the GA4 property to Search Console, set data retention to 14 months (the privacy page says so), and turn off "Page changes based on browser history events" in the stream's enhanced measurement
- [x] Load the tag only on the public site (`app/views/home/index.html.erb`), never in admin. Take the measurement ID from a config variable (`GA_MEASUREMENT_ID`), so local and test environments send nothing
- [x] Add a consent banner in all four languages. Load analytics only after the visitor agrees, and let them change their choice later
- [ ] Confirm the consent and privacy wording with someone qualified. The site targets Romania (EU)
- [x] Add a privacy page (`/privacy`) that covers analytics, linked from the banner and the footer
- [x] Count page views when Vue changes the page, without counting the first page twice
- [x] Track contact form submissions (`generate_lead`), contact link clicks (`contact_click`), social link clicks (`social_click`) and fitting requests (`fitting_request`). Send no names, emails, phone numbers or message texts to Google
- [ ] In GA4 Admin → Events, mark `generate_lead`, `contact_click` and `fitting_request` as key events once they have arrived. `generate_lead` is covered by unit tests but not yet seen on production

Visitors who decline aren't counted, so use Search Console, not GA4, to judge search growth.

## Phase 1: Technical fixes

- [x] **Language codes.** `ua` is not an ISO 639-1 code, which [hreflang requires](https://developers.google.com/search/docs/specialty/international/localized-versions). Output `uk` in `<html lang>` and hreflang (`app/services/page_meta.rb`, `app/views/home/index.html.erb`, `app/controllers/sitemaps_controller.rb`), and `uk_UA`-style values in `og:locale`. Keep `ua` in URLs, the API and the database. Fix `document.documentElement.lang` in `client/src/shared/i18n/index.ts` too, which is shared with admin.
- [x] **Duplicate Ukrainian pages.** `/` and `/ua` each name themselves canonical. Use the unprefixed URL as canonical for both, point hreflang `uk` to it and `x-default` to `/en`. Applies to every page (`/ua/queen` → `/queen`); `/ua/...` keeps working.
- [x] **Canonical host.** Canonical URLs and the sitemap use `request.base_url`, so the herokuapp address presents itself as a separate site. Use a configured production host: config variable `SITE_URL` (`app/services/site_url.rb`); without it the request host is used.
- [x] **Sitemap.** `<loc>` lists only the unprefixed URLs. List all four languages, each with the full set of alternates, and add product images.
- [x] **`www`.** It didn't connect. Added the DNS `CNAME www` and the Heroku domain; Rails redirects (301) `www.<SITE_URL host>` to the main domain, keeping path and query. Verified on production 2026-12-30. Needs `SITE_URL=https://zlata-weddingfashion.com` set on Heroku (also the source of the canonical host).
- [x] **Compression.** JS and API responses are sent uncompressed (one 67 KB file would be 26 KB). Add `Rack::Deflater` (`config/application.rb`, text types only).
- [x] **Language switcher.** `LanguageSelector.vue` uses `href="#"`. Use real links to each language version (Ukrainian unprefixed, the others prefixed).

## Phase 2: Real content in the HTML

- [x] Render inside `#app`: H1, description, price, breadcrumbs, images with alt text, main menu and links to collections and products. The markup is in `app/views/home/content/` and follows the Vue components' class names; the texts are in `config/locales/shell.*.yml`, which a spec keeps equal to the app's `client/src/shared/locales/app/*.json`
- [x] Cover home, `/collections`, `/accessories`, collection, product and contacts pages. `/saved` stays `noindex` and empty. `/privacy` and the not-found page also stay empty: the app draws them
- [x] Use the same data and wording visitors see, in the language of the URL (prices too: `PriceLabel` matches the app's format)
- [x] Keep queries light: `PageMeta` reuses the collection it already loads for collection and product pages. Home, the list pages and contacts load their own records, and a product page also reads its colors and sizes

**How it works.** Rails sends the content only when a URL is loaded from the server: the first visit, a refresh, a link opened in a new tab, and every crawler request. Moving between pages inside the site is handled by Vue Router with API calls, as before, with no server HTML. The app mounts next to the server content (hidden, but laid out at window size, so the slider and gallery measure themselves), and removes the server content once every loader has finished (`client/src/app/handover.ts`). After 5 seconds it stops waiting for minor parts, but never for the main content of a page: if that fails to load (not a 404), the app is removed and the server's page stays, with its title and plain links. The styles of the page's chunks are linked in the shell (`vite_tags ... views:`), so the content is styled before the app loads.

**Main risk, resolved.** `app.mount('#app')` used to replace the Rails content, and the views start with a loading spinner. The handover above keeps the Rails content visible until the data has arrived. Checked in Chromium on slow 4G on production (2026-12-30): no spinner over the server content, layout shift 0.0005–0.014 on the content pages (below the 0.1 limit), handover after 2.6–4 s.

**Left out of the server version** (the app adds them after the handover): save and share buttons, the mobile menu drawer (small screens get a plain list of menu links instead), the wishlist link, the social icons, the "Ask on" buttons, the contact form, the product info sections, and the steps and Instagram sections on home. On the contacts page the contacts are plain text, not links. Hero slides now use the slide title as alt text (Phase 5).

**Known, not from Phase 2:** the app-drawn not-found page shifts by about 0.13 when it loads, since it never had server content.

## Phase 3: Titles, descriptions and structured data

- [x] Titles that say what the page is, in each language, e.g. "Весільна сукня Diana – колекція Queen | Zlata". Accessories have their own wording. The "evening dresses" wording was dropped: that collection is being removed. Templates are in `config/locales/seo.*.yml` (`seo.templates`)
- [x] Unique titles and descriptions for home, collections, accessories and contacts in `config/locales/seo.*.yml`. Privacy and saved keep "page | site name"
- [x] Optional localized `seo_title` and `seo_description` for collections and products: fields in the concerns (no fallback to another language), admin strong params, admin forms and data import. When empty, the template is used; when set, the text replaces the template as typed (HTML removed)
- [x] Use the same titles in Vue (`useSeoTitles.ts`, `useDocumentTitle` in `usePageTitle.ts`), so they don't change after loading. The `SEO_*_TITLE` texts in `client/src/shared/locales/app/*.json` must equal `seo.templates.*_title`; `spec/locales/seo_spec.rb` checks it. A literal `|` is written `{'|'}` in the JSON, because vue-i18n reads a bare `|` as a plural separator
- [x] JSON-LD: `Organization` (logo and the published social profiles) and `WebSite` on home, `BreadcrumbList` on inner pages (the same trail as the visible breadcrumb). Not on saved or the not-found page
- [x] Keep `Product` JSON-LD only on priced items: Google [requires](https://developers.google.com/search/docs/appearance/structured-data/product-snippet) an offer, review or rating

**Checked on production (2026-12-30):** the titles, descriptions, canonicals and JSON-LD of home (all four languages), the list pages, contacts, a collection, a product, a priced product and an accessory are as designed; an unknown URL answers 404. In Chromium the title is the same before and after the handover on 9 pages, with no script errors, and it follows client-side navigation.

**Left for the content phase:** long or awkward collection names make clumsy titles (`COLLECTION ''SHINE'' collection`, `WEDDING DRESSES 2021 wedding dress collection`, Latin names inside Ukrainian titles). Rename the collections (Phase 4), or set a `seo_title` per collection in the meantime. The admin fields were not tried on production.

## Phase 4: Content

1. **Collections.** Translate the names and write a short intro for all 12, and show it on the collection page. Reduce the emphasis on the year in titles. Check that renaming doesn't change the slugs; the URLs must stay.
2. **Products,** in batches, starting with top dresses and the newest collections: Ukrainian, then Romanian, then English.
3. **Prices** where possible: they show in search results and answer a common question.
4. **New pages:** ordering and delivery, how to take measurements, FAQ. Pages by style (A-line, lace, plus size) only if Search Console shows demand.

Rules for the drafts:
- Describe only what the photo or the data shows. Fabric, sizing, production time and delivery facts come from the owner.
- Review every batch. Google's [guidance](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content) says generating many pages without added value may violate its spam policy.
- Export a backup first, test the import on the local database, then import to production after confirmation.

## Phase 5: Images and speed

- [x] Load the first slide and the main product photo with `fetchpriority="high"`; lazy-load the rest of the gallery (app and server content).
- [x] Set width and height so the page doesn't jump. Gallery and grid photos have `width="600" height="800"`, matching their 3:4 frames; hero slides sit in a fixed-height box and have none.
- [x] Descriptive alt text, e.g. "Весільна сукня Diana, фото 2", instead of the same name on every photo. Hero slides use the slide title. Texts: `PHOTO_ALT_*` in the app locales and `shell.photo_alt_*`.
- [ ] Replace the 8 VK photos and check all photos for failures. `script/check_images.rb [BASE_URL]` does the check. Run on production on 2026-12-30 (865 photos): 18 fail. The 8 VK photos (`all-accessories/1701–1708`) time out. 10 `i.ibb.co` photos return 404: the 2019 home slide, `collection-queen/miroslava` and `katerina`, `wedding-dresses-2021/francoize-1`, `autumn-collection-2020/athena`, `wedding-dresses-2020/edita` and `frida`, `wedding-dresses-2018/lorraine`, `wedding-dresses-2017/esther`, `accessoires/wg-01`. 299 photos are over 500 KB, the largest 3.1 MB.

**Checked on production (2026-12-30):** in the served HTML and in Chromium after the handover (no script errors), the first slide and the main product photo are `eager` with `fetchpriority="high"`, the other gallery photos are `lazy`, product photos carry `width=600 height=800`, and the alt text is "ED-03 wedding dress, photo 1" (Ukrainian: "Весільна сукня ED-03, фото 1"); an accessory says "bridal accessory". The accessory page with the VK photos doesn't reach the `load` event within 30 seconds, because those 8 photos hang. Not checked: Russian and Romanian pages, the width and height of the grid photos on the live site, Lighthouse.

**Limit:** without resizing or an image CDN, 400 KB–1.3 MB photos will probably keep mobile loading slow. Uploading smaller copies of the heaviest ones to the same host would help. Revisit the hosting decision if Core Web Vitals stay poor.

## Phase 6: Off-site

- [ ] Link the site from the Instagram, Pinterest, Facebook and Telegram profiles.
- [ ] Publish dresses as Pins that link to their product pages.
- [ ] Get listed in wedding directories in Ukraine, Romania and Moldova.

## Possible later

The showroom could support local SEO: a Google Business Profile (it [requires](https://support.google.com/business/answer/3038177) a location customers can visit), a showroom page and `LocalBusiness` structured data. This needs the city, a decision on publishing the address, and the visiting hours.

## Order and release

**0 → 1 → 2 → 3.** Phase 4 texts can start alongside Phase 2, Phase 5 any time after Phase 1, Phase 6 after Phase 3.

- One PR per phase. No SEO release during the cutover in `EU_REGION_MIGRATION_PLAN.md`.
- Any change under `client/src` includes the rebuilt `public/build` in the same commit.
- API responses stay compatible with the old version.
- Every production deploy and data import needs confirmation.

## Checks

- [x] `spec/requests/public/shell_spec.rb` covers language codes, canonical, host, sitemap, body content, titles, descriptions and JSON-LD in all four languages (Phases 1–3)
- [ ] Vitest and Playwright pass, including the language switcher and the Rails-to-Vue handover. Vitest covers the handover (`handover.spec.ts`), the language switcher and the page titles (`pages.spec.ts`); the Playwright specs haven't been run since Phase 2
- [ ] GA4 sends nothing before consent, nothing from admin, and one page view per page
- [ ] Rich Results Test passes for a home, collection and priced product page (the structured data was checked in the served HTML on 2026-12-30, but not yet in Google's tool)
- [ ] URL Inspection in Search Console shows the content and the chosen canonical
- [ ] Lighthouse (mobile) before and after: no regressions
- [ ] Search Console review 4 and 12 weeks after release: indexed pages, impressions without the brand name, clicks by language
