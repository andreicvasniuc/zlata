# Product detail page: info sections

Plan for adding two collapsible sections (Details & Fabric, Delivery & Payment) to the product detail page,
e.g. `/collection-shine/josephine`.

## What exists already

Save and Share are already built in `client/src/app/components/ProductActions.vue`. Save uses the localStorage
wishlist (`stores/wishlist.ts`). Share opens the device share sheet, or copies the link where there isn't one.
Both keep their current style: centred, uppercase.

## Decisions

- Two sections sit below Save/Share. They open and close independently and both start collapsed.
- **Details & Fabric** is product specific:
  - each product gets a localized `details_text` field
  - like `name` and `description`, it's copied to all four locales when a product is created
  - if a product's `details_text` is empty, the section shows the site-wide default details text, which is
    localized and editable in admin
  - if both are empty, the section is hidden
- **Delivery & Payment** is site-wide only:
  - one localized `delivery_text`, editable in admin and the same for every product
  - there's no per-product field
  - if it's empty, the section is hidden
- The text is plain, with line breaks kept (`white-space: pre-line`). No HTML.
- Section titles are fixed i18n strings and can't be edited in admin.
- The existing product description stays where it is, above the Inquire button.

## 1. Backend: product field

- `app/models/concerns/product_concern.rb`: add `details_text` (`String`, `localize: true`).
- `app/models/admin/product.rb`: copy `details_text` in `create_for_all_locales`.
- `app/controllers/admin/products_controller.rb`: add `details_text` to `product_params`.
- `lib/data_processor.rb`: import `details_text` for products. Export already includes it through `as_json`.

## 2. Backend: site-wide texts (new singleton model)

- `app/models/concerns/product_info_concern.rb` holds `store_in collection: 'product_infos'` and two localized
  fields:
  - `details_text`: the default for products whose own `details_text` is empty
  - `delivery_text`: the only source for Delivery & Payment
- `app/models/product_info.rb` (public) and `app/models/admin/product_info.rb` (admin) include the concern.
  There's only ever one document, loaded with `first_or_create`.
- Public route: `GET /(:locale)/api/product_info/show` → `ProductInfoController#show`.
- Admin routes: `GET` and `PATCH /:locale/admin/product_info` → `Admin::ProductInfoController`
  (inherits `SecuredController`). Strong params permit `details_text` and `delivery_text`.
- `DataProcessor`: export and import the document under a new `productInfo` key.
- Seed task `rake product_info:seed`. It fills only the locales that are still empty, using the copy below,
  so running it again never overwrites admin edits.
- Request specs:
  - public `show`, including when no document exists yet
  - admin `show` and `update`, with and without a token
  - the new product param
  - export and import of `productInfo` and of the product `details_text`

## 3. Frontend: public site

- `@shared/types`: add optional `details_text` to `Product`, and a new `ProductInfo` type with `details_text`
  and `delivery_text`.
- `shared/api/resources/public/index.ts`: add a cached `productInfoApi.get()`.
- New component `client/src/app/components/ProductInfoSections.vue`:
  - built on native `<details>`/`<summary>`, which gives keyboard support and accessibility with no JS state
    and keeps the text in the HTML
  - `−`/`+` indicator, uppercase tracked titles and dividers, styled like the screenshots
  - Details & Fabric shows the product's `details_text`, otherwise the default `details_text`, otherwise
    nothing (the section is hidden)
  - Delivery & Payment shows the site-wide `delivery_text`, otherwise nothing (the section is hidden)
- `views/ProductView.vue`: load `productInfoApi.get()` in the existing `Promise.all`. The page still loads if
  this call fails; Details & Fabric then uses only the product text and Delivery & Payment is hidden.
- `components/ProductDetails.vue`: render `ProductInfoSections` after `ProductActions`.
- Locale files `client/src/shared/locales/app/{en,ua,ru,ro}.json`: add `DETAILS_FABRIC` and `DELIVERY_PAYMENT`.
- Vitest (`ProductInfoSections.spec.ts`):
  - shows the product's details text
  - uses the default details text when the product text is empty
  - hides Details & Fabric when both are empty
  - shows the site-wide delivery text, and hides the section when it's empty
  - both sections start collapsed

## 4. Frontend: admin

- `admin/components/ProductEditor.vue`: one `details_text` textarea on the Basic tab, below Description,
  included in the form, `reset()` and the payload.
- New page `admin/views/ProductInfoView.vue`:
  - route `/product-info` in `admin/router.ts`
  - a `PRODUCT_INFO` entry in the `AdminLayout.vue` navigation
  - two textareas, "Default details & fabric" and "Delivery & payment", and a Save button, edited per locale
    like every other admin screen
- Admin API resource `shared/api/resources/productInfo.ts` with `get()` and `update()`.
- Admin i18n keys in the admin locale files.
- Tests:
  - Vitest spec for `ProductInfoView` and for the `ProductEditor` payload
  - Playwright `e2e/admin/product-info.spec.ts`:
    - edit the delivery text and the default details text, and check both show on a product page with no
      `details_text` of its own
    - restore the original texts

## 5. Build and release

1. Run `pnpm check`, the rspec suite and `bin/ci`.
2. Run `pnpm build`. The regenerated `public/build/` goes in the same commit as the `client/src` changes.
3. After the Heroku release, run `heroku run rake product_info:seed -a zlata-weddingfashion`.
4. Deploying is outward-facing, so it needs the user's confirmation first.

## Risks to check during implementation

- **Locale fallback in production.** `config.i18n.fallbacks = true` is set in production. A cleared `ua` value
  of a product's `details_text` may then show the `en` product text instead of the Ukrainian default. The same
  applies to the site-wide `details_text` and `delivery_text`, where `ua` could show the `en` text. Write a spec
  with fallbacks enabled. If it happens, turn fallbacks off for these fields (Mongoid's `fallbacks: false`
  field option) or treat blank values as missing.
- **API compatibility.** Product JSON gains a `details_text` key, so `script/api_snapshot.rb compare` will
  report those responses as different. This is an intended addition, not a regression.
- **Copy on create.** New products copy `details_text` to all locales, so a product created in English shows
  English details text on the `ua`/`ru`/`ro` sites until someone edits it. That's the same as `name` and
  `description` today.

## Default copy (draft, needs review)

The English text is taken from the design screenshots. The `ua`, `ru` and `ro` texts are drafts and need
review by a native speaker before seeding.

### Section titles

| Key                | en                 | ua                 | ru                | ro                  |
| ------------------ | ------------------ | ------------------ | ----------------- | ------------------- |
| `DETAILS_FABRIC`   | Details & Fabric   | Деталі та тканина  | Детали и ткань    | Detalii și țesătură |
| `DELIVERY_PAYMENT` | Delivery & Payment | Доставка та оплата | Доставка и оплата | Livrare și plată    |

### Site-wide `details_text` (default for products without their own)

- **en:** Fabric, lining and finishing details are shown at the fitting, where you can see and feel every
  layer of the dress.
- **ua:** Деталі тканини, підкладки та оздоблення ми показуємо на примірці, де ви зможете побачити й відчути
  кожен шар сукні.
- **ru:** Детали ткани, подкладки и отделки мы показываем на примерке, где вы сможете увидеть и почувствовать
  каждый слой платья.
- **ro:** Detaliile despre țesătură, căptușeală și finisaje vi le arătăm la probă, unde puteți vedea și simți
  fiecare strat al rochiei.

### Site-wide `delivery_text`

- **en:** Ask us about delivery, payment options and timing. We confirm everything when you book your fitting.
- **ua:** Запитайте нас про доставку, способи оплати та терміни. Усе це ми погоджуємо під час запису на
  примірку.
- **ru:** Спросите нас о доставке, способах оплаты и сроках. Всё это мы согласовываем при записи на примерку.
- **ro:** Întrebați-ne despre livrare, modalitățile de plată și termene. Confirmăm totul când vă programați la
  probă.
