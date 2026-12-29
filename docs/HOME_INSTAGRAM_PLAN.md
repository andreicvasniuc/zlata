# Home page: Instagram section ("Follow us on Instagram")

Plan for adding an Instagram section to the home page. It has the account handle as an eyebrow, a serif heading, an
"INSTAGRAM" link to the profile, and a row of up to 6 square photos. Every piece of it can be edited in admin. It
copies the `StepsSection` singleton pattern from #58. Everything is named `InstagramSection`.

## What exists already

- `client/src/app/views/HomeView.vue` renders `HeroSlider`, `TopProducts` and then `StepsSection`.
- The `StepsSection` singleton (`HOME_HOW_IT_WORKS_PLAN.md`) is the pattern to copy:
  - one document in its own collection, with an embedded list
  - `assign_steps` keyed by id, so saving one locale keeps the other translations
  - a public `show` endpoint and admin `GET`/`PATCH`
  - a `DataProcessor` key, an idempotent seed task and the admin `StepsSectionView`
- Nothing in the codebase pulls content from Instagram. Admin images are added by pasting a URL (`ImageUrlField.vue`).
  Image records store only a `url`.
- The Instagram profile is already set up as a `SocialNetworking` record with `css_class: 'ti-instagram'`. The footer
  icons (`SocialLinks.vue`) and the "Ask on Instagram" button (`ProductAskButtons.vue`) both use it, through
  `socialNetworkingsApi.list()`.
- `client/src/app/icons.ts` already has `IconInstagram` (simple-icons).
- `client/src/app/styles/site.css` already has `.eyebrow`, `.text-link` (the underlined uppercase link) and
  `--color-surface` (#faf8f5), which match the screenshot.

## Decisions

- Photos are tiles managed in admin. There's no Instagram API, Meta app or token. Each tile has an image URL, an optional
  post URL and alt text. The order is the list order.
- The image URL and the post URL are shared across locales. The alt text is localized (`fallbacks: false`).
- Clicking a tile opens its post in a new tab. Without a post URL, it falls back to the profile URL. With neither, the
  tile isn't a link.
- The handle (`@zlata_weddingfashion`) and the "INSTAGRAM" link come from the published `SocialNetworking` record with
  `css_class: 'ti-instagram'`. The profile is configured in one place. The handle is the first path segment of that
  record's URL. If there's no such record, or the handle can't be read from its URL, the eyebrow is hidden. Without the
  record, the link is hidden too. The tiles still show.
- The `heading` and the `link_label` are localized and edited in admin.
- Admin can add, remove and reorder tiles. The public site shows the first 6 tiles that have an image. The section is
  hidden when it's unpublished or when no tile has an image.
- The section goes after `StepsSection`, as the last block before the footer.
- The grid has 2 columns on phones, 3 from `sm` and 6 from `lg`. Tiles are square, with `object-fit: cover`.
- On hover and focus, a tile gets a dark overlay with the Instagram glyph and a slight zoom. There's no zoom under
  `prefers-reduced-motion`.
- The image URL and the post URL must be `http(s)` (no `javascript:` links). Both the model and the admin form check
  this.
- The public component `InstagramSection.vue` only renders the props it's given. `HomeView` loads the data and passes it
  in, so the component can be reused on other pages.
- There's only one document, and it isn't keyed per page.
- The section uses the site's fonts (Lato and Cormorant Garamond), not the Inter-like body font in the screenshot.

## 1. Backend

- `app/models/concerns/instagram_section_concern.rb`:
  - `store_in collection: 'instagram_sections'`
  - localized `heading` and `link_label` (`fallbacks: false`)
  - `published` (`Mongoid::Boolean`)
  - `embeds_many :tiles`
- Tile concern `app/models/concerns/instagram_section_tile_concern.rb` and models (`InstagramSectionTile` and
  `Admin::InstagramSectionTile`):
  - `image_url` and `post_url` (String), validated as `http(s)` URLs; `post_url` may be blank
  - localized `alt` (`fallbacks: false`)
- `app/models/instagram_section.rb` (public) and `app/models/admin/instagram_section.rb` (admin) include the concern.
  There's only ever one document.
- `Admin::InstagramSection#assign_tiles(list)` works like `assign_steps`:
  - Tiles whose `id` is in `list`: update `image_url` and `post_url`, and `alt` in the current locale only.
  - Tiles without an `id` are new: copy their `alt` to all locales with `LocaleLooper`.
  - Tiles missing from `list` are deleted.
  - The final order follows `list`, saved with one atomic `$set` of the whole array.
  - Invalid URLs are rejected with `422`, and nothing is saved.
- Public route: `GET /(:locale)/api/instagram_section/show` → `InstagramSectionController#show`, which returns
  `{ instagram_section: … }`. It returns `null` when the document is unpublished or doesn't exist.
- Admin routes: `GET` and `PATCH /:locale/admin/instagram_section` → `Admin::InstagramSectionController` (inherits
  `SecuredController`). Strong params `params.require(:instagram_section)` permit `heading`, `link_label`, `published`
  and `tiles: [:id, :image_url, :post_url, :alt]`.
- `lib/data_processor.rb`: export and import the document under a new `instagramSection` key, keeping all translations.
- Seed task `rake instagram_section:seed` (`lib/tasks/instagram_section.rake`), using the copy below:
  - fills in `heading` and `link_label` only for empty locales
  - doesn't create tiles; the section stays hidden until admin adds photos
  - sets `published: true` only when it first creates the document
  - running it again never overwrites admin edits
- Request specs:
  - public `show`: published, unpublished, and no document yet
  - admin `show`/`update`, with and without a token
  - editing a tile's `alt` in `ua` leaves its `en` text unchanged
  - adding, removing and reordering tiles
  - invalid image and post URLs are rejected
  - export and import of `instagramSection`
  - running the seed twice gives the same result

## 2. Frontend: public site

- `@shared/types`: add `InstagramSection` (`heading`, `link_label`, `published`, `tiles: InstagramSectionTile[]`) and
  `InstagramSectionTile` (`id`, `image_url`, `post_url`, `alt`).
- `shared/api/resources/public/index.ts`: add a cached `instagramSectionApi.get()`.
- New component `client/src/app/components/InstagramSection.vue`:
  - props: `heading`, `linkLabel`, `profileUrl` and `tiles`; it doesn't call the API
  - the handle is computed from `profileUrl`
  - markup:
    - a header row with the `.eyebrow` handle and an `h2` heading on the left
    - a `.text-link` on the right that opens in a new tab with `rel="noopener noreferrer"`
  - tiles are a `<ul>` of links (`target="_blank"`, `rel="noopener noreferrer"`), each with `<img loading="lazy">`
  - the alt text falls back to a new public i18n key, `INSTAGRAM_POST` ("Instagram post {n}"), in all 4 public locale
    files
  - the overlay icon is `aria-hidden`
  - skips tiles without an image, shows at most 6, and renders nothing when none are left
- `views/HomeView.vue`:
  - load `instagramSectionApi.get()` with `useLoader`
  - take the profile URL from the `ti-instagram` entry of `socialNetworkingsApi.list()`
  - render `<InstagramSection>` after `<StepsSection>`
  - render nothing while loading, when the response is `null`, or when the request fails, so the home page never
    breaks because of it
- Vitest:
  - `InstagramSection.spec.ts`:
    - renders the handle, the heading, the link and the first 6 tiles that have an image, in order
    - each tile links to its post, falls back to the profile, and isn't a link when it has neither
    - the eyebrow and the link are hidden without a profile URL
    - uses the alt fallback when the alt text is empty
    - renders nothing when no tile has an image
  - a home view test in `views/pages.spec.ts`: the section is hidden when the API returns `null` or fails

## 3. Frontend: admin

- Admin API resource `shared/api/resources/instagramSection.ts` with `get()` and `update()`.
- New page `admin/views/InstagramSectionView.vue`:
  - route `/instagram-section` in `admin/router.ts` and an `INSTAGRAM_SECTION` entry in the `AdminLayout.vue`
    navigation, after `STEPS_SECTION`
  - a form with a published toggle, a heading (`InputText`) and a link label (`InputText`)
  - a list of tile cards; each card has:
    - an image URL field with a thumbnail preview
    - a post URL field
    - an alt text field
    - up and down buttons, and remove (with confirm)
  - an "Add tile" button and a Save button; Save is disabled while a URL is invalid
  - reloads when the header language changes, like `StepsSectionView`
  - hints:
    - "Only the first 6 tiles with an image are shown. The profile link comes from Social networks → Instagram."
    - "Use image URLs from your own image hosting, not links copied from Instagram, which expire."
    - "Texts are saved for the selected language. Adding, removing or reordering tiles, the URLs and publishing apply
      to all languages."
- Admin i18n keys in the 4 admin locale files.
- Tests:
  - Vitest `InstagramSectionView.spec.ts`: loads, edits, adds, removes and reorders tiles, validates URLs, and checks
    the payload
  - Playwright `e2e/admin/instagram-section.spec.ts`:
    - add a tile whose alt text is prefixed `e2e-`
    - check that it shows on `/`
    - unpublish and check that the section is gone
    - restore the original state

## 4. Build and release

1. Run `pnpm check`, the rspec suite and `bin/ci`.
2. Run `pnpm build`. The regenerated `public/build/` goes in the same commit as the `client/src` changes.
3. After the Heroku release, run `heroku run rake instagram_section:seed -a zlata-weddingfashion`, then add the photos
   in admin.
4. Deploying is outward-facing, so it needs the user's confirmation first.

## Risks to check during implementation

- **Losing translations on save.** Assigning a fresh `tiles` array would wipe the other locales' alt texts. That's why
  `assign_tiles` keys on tile ids, and a spec covers it.
- **Hotlinked Instagram images.** Instagram CDN URLs (`cdninstagram.com`) expire and break the tiles. Admin should paste
  images hosted the same way as product and slide images. The admin hint says so.
- **Missing Instagram record.** If the `ti-instagram` social network is unpublished or deleted, the handle and the link
  disappear, and tiles without a post URL aren't clickable. That's intended, and a Vitest case covers it.
- **API compatibility.** This is a new endpoint and no existing response changes, so `script/api_snapshot.rb compare`
  should report no differences.
- **SEO.** The section renders on the client. `PageMeta` and the sitemap are unchanged.

## Default copy (draft, needs review)

The English is from the design screenshot. The `ua`, `ru` and `ro` texts are drafts and need a native speaker's review
before seeding.

| Field        | en                     | ua                         | ru                          | ro                       |
| ------------ | ---------------------- | -------------------------- | --------------------------- | ------------------------ |
| `heading`    | Follow us on Instagram | Стежте за нами в Instagram | Следите за нами в Instagram | Urmăriți-ne pe Instagram |
| `link_label` | Instagram              | Instagram                  | Instagram                   | Instagram                |

The handle isn't seeded. It comes from the Instagram social network's URL.
