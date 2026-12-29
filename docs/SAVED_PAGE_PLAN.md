# Saved page: intro text and "Book a fitting" button

Plan for adding two things to the Saved page (`/saved`):

- an intro paragraph under the heading, editable in admin
- a "Book a fitting for these dresses" button under the grid, which opens Contacts with the message prefilled with the
  names of the saved dresses

The backend copies the `ProductInfo` singleton pattern. Everything is named `SavedPage`.

## What exists already

- `client/src/app/views/SavedView.vue` renders `PageLayout` (a centered band with breadcrumbs and an h1) and then
  `ItemGrid`. `PageLayout` has no slot or prop for text under the heading.
- The saved list lives only in `localStorage` (`zlata.wishlist`: id, collection slug, product slug), through
  `client/src/app/stores/wishlist.ts`. `SavedView` reads the product names from the collections. It drops products that
  were deleted or unpublished, and it keeps the list when a request fails.
- "Book a fitting" in the header (`AppHeader.vue`) and in the mobile menu (`MobileMenu.vue`) is a plain link to
  `/contacts`.
- The product page (`ProductDetails.vue`) links to `/contacts?product=<name>`. `ContactForm.vue` turns that into a
  prefilled message (`INQUIRY_PREFILL`, about availability and pricing, in 4 locales). It handles one product only.
- `ProductInfo` is a text-only singleton that can be copied as a template:
  - concern with `FIELDS`
  - public `GET /api/product_info/show`
  - admin `GET`/`PATCH /admin/product_info`
  - `productInfo` key in `DataProcessor`
  - idempotent `product_info:seed`
  - `ProductInfoView.vue`
- `PageMeta` already knows `saved` (title "Saved dresses", noindex). It needs no change.

## Decisions

- The heading stays "Saved dresses", with the centered band every inner page uses. The screenshot's "Favourites" name and
  left-aligned layout aren't used.
- The intro is a localized `intro` field (`fallbacks: false`) on a `SavedPage` singleton that can be edited in admin.
  When the intro is empty, the paragraph is hidden.
- The button label is a static locale string, `BOOK_SAVED`, with one label for any number of dresses.
- The intro and the button show only when at least one saved dress is listed. The empty state ("You have not saved
  anything yet…" plus a link to the collections) stays as it is.
- When some collections failed to load, the button still shows for the dresses that loaded.
- If the intro request fails, only the intro is hidden. The saved list renders as usual.
- The button goes to `/contacts?fitting=Spenser&fitting=Diana`. This is a new, repeatable param. The existing
  `?product=` (the availability/pricing wording) stays as it is.
- The names come from the cards that loaded, in the current locale and in the card order. The list is capped at 20
  names of up to 120 characters each. The names are plain text, never personal data.
- If both `fitting` and `product` are in the URL, `fitting` wins.

## 1. Backend

- `app/models/concerns/saved_page_concern.rb`:
  - `store_in collection: 'saved_pages'`
  - `FIELDS = %i[intro]`, each a localized String (`fallbacks: false`)
- `app/models/saved_page.rb` (public) and `app/models/admin/saved_page.rb` (admin) include the concern.
- `app/controllers/saved_page_controller.rb`: `show` → `render json: { saved_page: SavedPage.first_or_initialize }`.
  The route is `get 'saved_page/show', to: 'saved_page#show'` in the public API scope (`/(:locale)/api/saved_page/show`).
- `app/controllers/admin/saved_page_controller.rb`: `show`/`update`, copied from `Admin::ProductInfoController`:
  - `first_or_create`
  - `params.require(:saved_page).permit(*SavedPageConcern::FIELDS)`
  - The route is `resource :saved_page, only: [:show, :update], controller: 'saved_page'`.
- `lib/data_processor.rb`: a `savedPage` key in the export and an `import_saved_page`, the same as `productInfo`.
- `lib/tasks/saved_page.rake`: `saved_page:seed` fills only the locales that are still empty and never overwrites admin
  edits. Default texts:
  - en: "Dresses you saved on this device. Book a fitting to try them on in our salon."
  - ua: "Сукні, які ви зберегли на цьому пристрої. Запишіться на примірку, щоб приміряти їх у нашому салоні."
  - ru: "Платья, которые вы сохранили на этом устройстве. Запишитесь на примерку, чтобы примерить их в нашем салоне."
  - ro: "Rochiile pe care le-ați salvat pe acest dispozitiv. Programați-vă la o probă pentru a le încerca în salonul nostru."

## 2. Frontend, public site

- `client/src/shared/types`: add a `SavedPage` type (`intro?: string`).
- `client/src/shared/api/resources/public/index.ts`: add
  `savedPageApi = { get: () => cached<{ saved_page: SavedPage }>('/saved_page/show') }`.
- `client/src/app/components/PageLayout.vue`: add an optional `lead` prop. It renders a `<p class="page-lead">` under the
  h1, inside the band. The paragraph is muted (`--color-ink-soft`), has a max width and is centered. Other pages can
  reuse it.
- `client/src/app/views/SavedView.vue`:
  - Load the intro alongside the collections, with `Promise.allSettled` so that a failed intro hides only the intro.
  - Pass `:lead="items.length ? intro : undefined"`.
  - Under the grid, when `items.length`, show a centered
    `RouterLink.btn.btn-primary` (`data-testid="book-saved"`) to
    `{ path: localePath('/contacts'), query: { fitting: items.map((item) => item.name) } }`.
- `client/src/app/components/ContactForm.vue`:
  - Read `route.query.fitting`, which can be a string or an array.
  - Trim each name, drop empty ones, and cap the list at 20 names of 120 characters each.
  - When there are names, prefill `FITTING_PREFILL` with one `- name` per line. Otherwise keep the current
    `product` behaviour.
- New app locale keys (`client/src/shared/locales/app/*.json`). The `{products}` value is the joined `- name` lines.

  | key               | en                                                                       | ua                                                                 | ru                                                                  | ro                                                                       |
  | ----------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------ |
  | `BOOK_SAVED`      | Book a fitting for these dresses                                         | Записатися на примірку цих суконь                                  | Записаться на примерку этих платьев                                 | Programați o probă pentru aceste rochii                                  |
  | `FITTING_PREFILL` | Hello! I would like to book a fitting to try on these dresses:\n{products} | Добрий день! Хочу записатися на примірку цих суконь:\n{products} | Здравствуйте! Хочу записаться на примерку этих платьев:\n{products} | Bună ziua! Aș dori să mă programez la o probă pentru aceste rochii:\n{products} |

## 3. Frontend, admin

- `client/src/shared/api/resources/savedPage.ts`: `savedPageApi.get()` / `update(saved_page)`, copied from
  `productInfo.ts`.
- `client/src/admin/views/SavedPageView.vue`: one textarea for `intro`, saved for the current locale. It is copied from
  `ProductInfoView.vue`.
- `client/src/admin/router.ts`: add the `saved-page` route.
- `client/src/admin/layouts/AdminLayout.vue`: add a "Saved page" menu item.
- `client/src/admin/composables/useNotify.ts`: add `savedPageSaved`.
- Admin locale keys (`client/src/shared/locales/admin/*.json`): the menu title, the field label and the "saved" notice.

## 4. Tests

- `spec/requests/saved_page_spec.rb`:
  - public `show`: empty, seeded, per locale
  - admin `show`/`update`: needs a token, and an update keeps the other locales
- `spec/requests/admin/data_and_contact_form_spec.rb`: add `savedPage` to the export keys.
- `client/src/app/views/SavedView.spec.ts`:
  - The intro shows when dresses are listed. It is hidden when the list is empty, when the intro is empty and when the
    intro request fails.
  - The button `href` has the `fitting` params in card order and keeps the locale prefix (`/ro/contacts?...`).
  - There's no button when the list is empty.
- `client/src/app/components/ContactForm.spec.ts`:
  - one and several `fitting` values
  - the name and count caps
  - `fitting` wins over `product`
- `client/src/admin/views/SavedPageView.spec.ts`: loads and saves the intro.
- Optional Playwright check: clicking the Saved page button opens Contacts with the message prefilled.

## 5. Ship

- Run `pnpm check`, rspec and `bin/ci`, then `pnpm build`. Commit the regenerated `public/build/` in the same commit.
- After the deploy, run `heroku run rails saved_page:seed`. Until then the intro is hidden, which does no harm.
- The ua/ru/ro copy needs review by a native speaker.
