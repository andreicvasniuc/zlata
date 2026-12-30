# Product page: virtual try-on ("Try it on")

Plan for a virtual try-on on the product page. A visitor uploads a photo of themselves, and an external AI service
returns the same photo with the person wearing the selected dress. Nothing in Rails or Vue generates the image: the
app sends the visitor's photo and the dress image to a provider and shows the result. Everything is named `TryOn`.

Step 0 (pick the provider) must be done before the rest. The design keeps the provider behind one service class so
that choice doesn't change the API or the UI.

## What exists already

- Product images are embedded `ProductImage` records that store only a `url` (`ImageConcern`). Admin adds them by
  pasting a URL (`ImageUrlField.vue`). Almost all of them are hosted on ImgBB (`i.ibb.co`). The backend has no file
  storage.
- Product photos show a model wearing the dress. They aren't flat garment shots, so the provider must accept
  garment-on-model input.
- `ProductImage` already has one per-product flag, `is_cover`, set through
  `PATCH /admin/collections/:collection_id/products/:product_id/images/:id/make_cover` and the "Make cover" toggle in
  `ProductEditor.vue`. The try-on image flag copies this.
- The public API has no product endpoint. `ProductView` loads the collection with its embedded products, and the public
  routes follow that nesting.
- `ProductActions.vue` (Save, Share) is where the new button goes.
- The app has no rate limiting, no background jobs, no Redis and no CSP initializer. `config.cache_store` isn't set in
  production, so the Rails default applies (file store in `tmp/cache`, per dyno and lost on restart).
- Secrets come from environment variables (`ENV['gmail_password']`, `DB_URI`).
- Heroku cuts off any request that takes longer than 30 seconds. A try-on takes about 5 to 40 seconds.
- The public site has no privacy policy page.

## Decisions

- **Provider:** chosen in step 0 by testing real Zlata dresses, not from vendor marketing. The candidates:
  - a dedicated try-on API (FASHN, Kling/Kolors, Photoroom, Perfect Corp, or Google Vertex AI Virtual Try-On)
  - a general AI image editor (a Gemini image model, an OpenAI image model, or FLUX Kontext)

  Self-hosting an open-source model (IDM-VTON, CatVTON, Leffa) is ruled out. It needs GPUs, and several of these models
  are licensed for non-commercial use only.
- **No storage of visitor photos.** The photo goes from the request straight to the provider and is never written to
  Mongo, disk or logs. The result is returned to the browser and not kept. Sharing or saving results would need new
  storage (S3 or similar) and is out of scope.
- **Async flow.** `create` starts the provider job and returns at once. The browser polls `status` every 2 seconds. No
  request waits for the generation.
- **Signed job tokens instead of a jobs collection.** The provider's job id, the product id and an expiry (15 min) are
  signed with `Rails.application.message_verifier(:try_on)`. The status endpoint accepts only a valid token, so nobody
  can poll another visitor's job, and no job state is stored.
- **One try-on image per product**, marked by admin (`is_try_on` on `ProductImage`, like `is_cover`). It should be a
  front-facing, full-length photo on a plain background. A product has try-on only when it has a try-on image. There's
  no separate on/off flag.
- **Global kill switch.** The feature is enabled only when `TRY_ON_PROVIDER_KEY` is set and `TRY_ON_ENABLED=true`.
  When it's off, the button is hidden and the endpoints return `404`.
- **Abuse and cost limits ship with the first release:**
  - Rails 8 `rate_limit` on `create`: 5 per IP per hour
  - a daily budget: one Mongo document per day with an atomic `$inc`; `create` returns `429` once it reaches
    `TRY_ON_DAILY_LIMIT`
  - a CAPTCHA (Cloudflare Turnstile) is an open question for the client
- **Photo prepared in the browser.** The browser resizes the photo to at most 1536 px on the long side and re-encodes
  it as JPEG. This keeps the upload small and drops EXIF data, including GPS location. The server still checks the
  type (JPEG, PNG or WebP, by magic bytes) and the size (at most 10 MB).
- **Consent before upload.** The visitor must tick a checkbox. The text says the photo is sent to an external AI
  service, isn't stored by Zlata, and that the result is an AI preview that may differ from the real fit.

## 0. Provider spike (1–2 days, before any app code)

- Choose about 10 real dresses: different silhouettes (A-line, mermaid, ball gown), at least one with a train, one
  with sheer lace, and one with long sleeves.
- Use 5 test photos of staff who agree to it in writing, with different body types, poses and backgrounds.
- Run them through 2–3 providers with a throwaway script in the scratchpad, not committed.
- Score each result for:
  - the dress matching the real one (silhouette, train, lace, neckline)
  - the person's face and body kept unchanged
  - visible artifacts
  - speed and cost per image
- Also check for each provider:
  - whether it keeps uploaded photos, and whether there's a zero-retention option
  - whether it offers EU data hosting and a data processing agreement
  - whether it accepts an image URL or needs base64
  - how results are returned (a temporary URL or inline data)
- Show the client the results side by side and decide together. If no provider is good enough for wedding dresses,
  stop here.

## 1. Backend

- `ImageConcern`: add `is_try_on` (`Mongoid::Boolean`).
- `Admin::Product#set_try_on_image(image_id)`: works like `set_image_cover`; at most one image per product is marked.
  Also add `clear_try_on_image`.
- Admin routes, nested like `make_cover`:
  - `PATCH .../images/:id/make_try_on`
  - `PATCH .../images/:id/clear_try_on`
- `ProductConcern#as_json` adds `try_on_image` (like `cover_image`) and `try_on_available`. `try_on_available` is true
  only when the global switch is on and the product has a try-on image.
- `app/services/try_on_client.rb` wraps the provider and is the only file that knows its API:
  - `start(person_jpeg:, garment_url:)` returns the provider's job id
  - `fetch(job_id)` returns `{ status: 'pending' | 'done' | 'failed', image: <url or data URI>, error: }`
  - uses `Net::HTTP` with a 15-second timeout, no new gem
  - maps provider errors to a small set: `invalid_photo`, `provider_busy`, `failed`
- `app/services/try_on_budget.rb`: the daily counter (`try_on_budgets` collection, `_id` = date, `$inc` with upsert).
- Public routes, inside `scope '/api'`:
  - `POST /(:locale)/api/collections/:collection_id/products/:product_id/try_on` → `TryOnsController#create`
  - `GET /(:locale)/api/try_ons/:token` → `TryOnsController#show`
- `TryOnsController#create`:
  - `404` when the switch is off, or the product is unknown, unpublished or has no try-on image
  - `422` for a missing, oversized or non-image `photo`
  - `429` from `rate_limit` or the daily budget
  - otherwise calls `TryOnClient.start` and returns `202 { token: … }`
- `TryOnsController#show`:
  - `404` for an invalid or expired token
  - otherwise `{ status, image, error }` from `TryOnClient.fetch`
- `config/initializers/filter_parameter_logging.rb`: add `:photo`, so the upload never reaches the logs.
- New config vars: `TRY_ON_ENABLED`, `TRY_ON_PROVIDER_KEY`, `TRY_ON_DAILY_LIMIT` (default 200). Document them in the
  README and DEPLOYMENT_RUNBOOK.md.
- Request specs, with `TryOnClient` stubbed and no real provider calls:
  - `create` covers each status above: switch off, unknown or unpublished product, product without a try-on image,
    bad file, oversized file, success
  - `create` returns `429` after the rate limit and after the daily budget; these specs use a memory cache store,
    because the test environment uses `:null_store`
  - `show` for a valid, tampered and expired token, and for each `fetch` status
  - admin `make_try_on`/`clear_try_on` with and without a token; marking a second image clears the first
  - `try_on_available` in the public collection JSON when the switch is on and when it's off
  - a spec that no photo bytes appear in the log

## 2. Frontend: public site

- `@shared/types`: add `try_on_image?`, `try_on_available?` to `Product`, and `TryOnStatus`.
- `shared/api/resources/public/index.ts`: add `tryOnApi.start(collectionId, productId, blob)` (multipart) and
  `tryOnApi.status(token)`.
- `client/src/app/tryOnPhoto.ts`: `preparePhoto(file): Promise<Blob>` resizes the photo with a canvas, re-encodes it as
  JPEG and honours EXIF orientation. It's a separate module, so it can be unit-tested.
- New component `client/src/app/components/TryOnDialog.vue`:
  - steps: consent → photo → generating → result or error
  - consent: a checkbox with the text from the Decisions section and a link to the privacy page
  - photo: a file input with `accept="image/*"`, which on phones offers the camera. Tips: a full-length photo, standing
    straight, facing the camera, good light, plain background
  - generating: a spinner and "This can take up to a minute". Polling stops when the dialog closes and gives up after
    90 seconds
  - result: the visitor's photo and the try-on photo side by side (stacked on phones), with "Download", "Try another
    photo" and "Ask about this dress" (reuses `ProductAskButtons`)
  - errors: a friendly message for each error code, plus the 429 message ("Try-on limit reached, please try again
    later")
  - accessible: focus trap, `Esc` closes it, and `aria-live` for the progress messages
- `ProductActions.vue`: a "Try it on" button, shown only when `product.try_on_available`, that opens the dialog.
- Public i18n keys in the 4 app locale files (`TRY_ON`, the consent text, tips, statuses and errors). The `ua`, `ru`
  and `ro` texts need a native speaker's review.
- Vitest:
  - `tryOnPhoto.spec.ts`: output size limits and JPEG type
  - `TryOnDialog.spec.ts`: can't upload without consent; polls until done; shows the result; handles failed, 429,
    timeout, and close while polling
  - `ProductActions.spec.ts`: the button is shown or hidden by `try_on_available`

## 3. Frontend: admin

- `ProductEditor.vue`: a "Try-on image" toggle on each image card, next to "Make cover". Hint: "Use a front-facing,
  full-length photo on a plain background. Only one image per product."
- Admin images API: `makeTryOn()` and `clearTryOn()`.
- Admin i18n keys in the 4 admin locale files.
- Tests:
  - Vitest `ProductEditor.spec.ts`: toggling the try-on image calls the API, and only one image shows as marked
  - Playwright: mark the try-on image on an `e2e-` product and check that the button appears on its page. The
    generation itself isn't tested end to end, so no real provider calls run in e2e.

## 4. Build and release

1. Run `pnpm check`, the rspec suite and `bin/ci`.
2. Run `pnpm build`. The regenerated `public/build/` goes in the same commit as the `client/src` changes.
3. Deploy with `TRY_ON_ENABLED` unset, so nothing is visible yet.
4. In admin, mark try-on images for a few products.
5. Turn the feature on with `TRY_ON_ENABLED=true` after the consent and privacy review is done. Watch the daily
   counter and the provider's billing for the first week.
6. Deploying is outward-facing, so it needs the user's confirmation first.

## Risks to check during implementation

- **Wedding dress quality.** Trains, ball-gown skirts, veils and sheer lace are the hardest case for try-on models.
  Step 0 decides whether the feature goes ahead.
- **Wrong representation.** General AI image editors may invent dress details or change the visitor's face. For a
  bridal salon, showing a dress that doesn't exist is worse than having no try-on. The disclaimer is required, and the
  spike scores this.
- **Privacy and consent.** Visitor photos are personal data.
  - The site needs a privacy policy page; there isn't one now.
  - We need a data processing agreement with the provider, ideally with zero retention and EU hosting.
  - Check the consent text with the client and the relevant Valtech legal/privacy owner before launch. This plan
    doesn't decide what's legally required.
- **Cost.** A public generate button invites abuse. The per-IP limit is per dyno, because the cache store is per
  dyno; with more than one dyno, the Mongo daily budget is the real cap. Add a spending alert on the provider side
  too.
- **Heroku limits.** Uploads go through Puma. The 10 MB limit and the browser-side resize keep the request short. The
  provider call in `create` must not wait for the generation, only for job creation (15-second timeout).
- **Result URLs.** If the provider returns temporary URLs, the browser may need to download the image before they
  expire. Check how long they last in step 0.
- **API compatibility.** `try_on_image` and `try_on_available` are new fields in the public collection JSON, so
  `script/api_snapshot.rb compare` will report them. They are added fields, like `price` and `details_text` before.
- **Rate limit specs.** The test environment uses `:null_store`, so the rate-limit specs must switch to a memory store,
  or they will pass without testing anything.

## Open questions for the client

- Is the visual quality from step 0 good enough to launch?
- Monthly budget, and the daily limit that follows from it.
- CAPTCHA (Cloudflare Turnstile) in the first release, or only if abuse shows up?
- Who writes and approves the privacy policy page and the consent text?
- Should "Ask about this dress" after a try-on attach the result? That would need storage and its own consent.
