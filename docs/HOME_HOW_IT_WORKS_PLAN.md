# Home page: steps section ("How it works")

Plan for adding a numbered steps section to the home page. It has an eyebrow, a serif heading and a row of numbered
steps, and every piece of it can be edited in admin. Everything is named `StepsSection` and not after its first
heading, "How it works". The heading is admin-editable copy, and the component can be reused on other pages.

## What exists already

- `client/src/app/views/HomeView.vue` renders `HeroSlider` and then `TopProducts`.
- The `ProductInfo` singleton is the pattern to copy. It has one document in its own collection, localized fields with
  `fallbacks: false`, a public `show` endpoint, admin `GET`/`PATCH`, a `DataProcessor` key, an idempotent seed task
  (`lib/tasks/product_info.rake`) and the admin `ProductInfoView`.
- `client/src/app/styles/site.css` already has the `.eyebrow` class and `--color-surface-alt` (#f4efe8), which match
  the screenshot's background.

## Decisions

- The section goes after Top Dresses, as the last block before the footer.
- Steps are an editable list. Admin can add, remove and reorder them. The numbers (01, 02, …) come from the order and
  can't be edited.
- The eyebrow, the heading, and each step's title and text are localized and editable per locale. Text is plain, with
  line breaks kept (`white-space: pre-line`). No HTML.
- The structure is shared across locales: which steps exist, their order, and the `published` flag. Adding, removing
  or reordering a step affects every locale. A new step's text is copied to all locales, the same way
  `name`/`description` are copied today.
- The section has its own admin screen, "Steps section", with a `published` toggle. The section is hidden when it's
  unpublished or when no step has a title.
- The whole section is edited and saved on one form (one `PATCH`). Steps don't get their own CRUD endpoints the way
  slides do, because there are only a handful of them.
- The public component `StepsSection.vue` only renders the props it's given. `HomeView` loads the data and passes it
  in, so the component can be reused on other pages.
- There's only one document, and it isn't keyed per page. Separate steps blocks on several pages would need a `key`
  field, which is out of scope.
- Steps have no links, as in the screenshot.
- The section uses the site's fonts (Lato and Cormorant Garamond), not the Inter-like body font in the screenshot.

## 1. Backend

- `app/models/concerns/steps_section_concern.rb`:
  - `store_in collection: 'steps_sections'`
  - localized `eyebrow` and `heading` (`fallbacks: false`)
  - `published` (`Mongoid::Boolean`)
  - `embeds_many :steps`
- Step concern `app/models/concerns/steps_section_step_concern.rb` and models (`StepsSectionStep` and
  `Admin::StepsSectionStep`): localized `title` and `text` (`fallbacks: false`). Order is the array order.
- `app/models/steps_section.rb` (public) and `app/models/admin/steps_section.rb` (admin) include the concern. There's
  only ever one document.
- `Admin::StepsSection#assign_steps(list)`. Only the current locale's text changes, and every other locale's
  translations stay as they are.
  - Steps whose `id` is in `list`: update `title`/`text` in the current locale.
  - Steps without an `id` are new: copy their text to all locales with `LocaleLooper`.
  - Steps missing from `list` are deleted.
  - The final order follows `list`.
- Public route: `GET /(:locale)/api/steps_section/show` → `StepsSectionController#show`, which returns
  `{ steps_section: … }`. It returns `null` when the document is unpublished or doesn't exist, so unpublished text is
  never exposed.
- Admin routes: `GET` and `PATCH /:locale/admin/steps_section` → `Admin::StepsSectionController` (inherits
  `SecuredController`). Strong params `params.require(:steps_section)` permit `eyebrow`, `heading`, `published` and
  `steps: [:id, :title, :text]`.
- `lib/data_processor.rb`: export and import the document under a new `stepsSection` key, keeping all translations.
- Seed task `rake steps_section:seed` (`lib/tasks/steps_section.rake`), using the copy below. It fills only empty
  locales. It creates the 4 steps only if none exist and sets `published: true` only on first creation. Running it
  again never overwrites admin edits.
- Request specs:
  - public `show`: published, unpublished, and no document yet
  - admin `show`/`update`, with and without a token
  - editing a step in `ua` leaves its `en` text unchanged
  - adding, removing and reordering steps
  - export and import of `stepsSection`
  - running the seed twice gives the same result

## 2. Frontend: public site

- `@shared/types`: add `StepsSection` (`eyebrow`, `heading`, `published`, `steps: StepsSectionStep[]`) and
  `StepsSectionStep` (`id`, `title`, `text`).
- `shared/api/resources/public/index.ts`: add a cached `stepsSectionApi.get()`.
- New component `client/src/app/components/StepsSection.vue`:
  - props: `eyebrow`, `heading` and `steps`; it doesn't call the API
  - a full-width band on `--color-surface-alt`, with content inside `.site-container`
  - `.eyebrow`, then an `h2` heading in Cormorant Garamond
  - an `<ol>` of steps; each number is `String(i + 1).padStart(2, '0')` in Cormorant with old-style numerals, in the
    gold accent, `aria-hidden` (the `<ol>` already gives the order to screen readers)
  - step title in the sans font, weight 700; text in `--color-ink-soft`
  - grid: 1 column on mobile, 2 at `sm`, as many as there are steps (up to 4) at `md`, wrapping when there are more
    than 4
  - skips steps without a title, and renders nothing when none are left
- `views/HomeView.vue`:
  - load `stepsSectionApi.get()` with `useLoader`
  - render `<StepsSection>` after `<TopProducts />`
  - render nothing while loading, when the response is `null`, or when the request fails, so the home page never
    breaks because of it
- Vitest:
  - `StepsSection.spec.ts`:
    - renders the eyebrow, heading and steps with numbers 01…n in order
    - skips steps without a title
    - renders nothing when the list is empty
  - a home view test (for example in `views/pages.spec.ts`): the section is hidden when the API returns `null` or
    fails

## 3. Frontend: admin

- Admin API resource `shared/api/resources/stepsSection.ts` with `get()` and `update()`.
- New page `admin/views/StepsSectionView.vue`:
  - route `/steps-section` in `admin/router.ts` and a `STEPS_SECTION` entry in the `AdminLayout.vue` navigation,
    after `PRODUCT_INFO`
  - a form with a published toggle, eyebrow (`InputText`), heading (`InputText`) and a list of step cards; each card
    has a title, a text (`Textarea`), up and down buttons, and remove (with confirm)
  - an "Add step" button and a Save button
  - reloads when the header language changes, like `ProductInfoView`
  - a hint under the heading: "Texts are saved for the selected language. Adding, removing or reordering steps and
    publishing apply to all languages."
- Admin i18n keys in the admin locale files.
- Tests:
  - Vitest `StepsSectionView.spec.ts`: loads, edits, adds, removes and reorders steps, and checks the payload
  - Playwright `e2e/admin/steps-section.spec.ts`:
    - add a step prefixed `e2e-` and edit the heading
    - check both on `/`
    - unpublish and check that the section is gone
    - restore the original state

## 4. Build and release

1. Run `pnpm check`, the rspec suite and `bin/ci`.
2. Run `pnpm build`. The regenerated `public/build/` goes in the same commit as the `client/src` changes.
3. After the Heroku release, run `heroku run rake steps_section:seed -a zlata-weddingfashion`.
4. Deploying is outward-facing, so it needs the user's confirmation first.

## Risks to check during implementation

- **Losing translations on save.** Assigning a fresh `steps` array would wipe the other locales. That's why
  `assign_steps` keys on step ids, and a spec covers it.
- **API compatibility.** This is a new endpoint and no existing response changes, so `script/api_snapshot.rb compare`
  should report no differences.
- **SEO.** The section renders on the client. `PageMeta` and the sitemap are unchanged.

## Default copy (draft, needs review)

The English is from the design screenshot. The `ua`, `ru` and `ro` texts are drafts and need a native speaker's review
before seeding.

### Eyebrow and heading

| Field     | en                             | ua                                       | ru                                      | ro                                         |
| --------- | ------------------------------ | ---------------------------------------- | --------------------------------------- | ------------------------------------------ |
| `eyebrow` | How it works                   | Як це працює                             | Как это работает                        | Cum funcționează                           |
| `heading` | From first look to perfect fit | Від першого погляду до ідеальної посадки | От первого взгляда до идеальной посадки | De la prima privire la potrivirea perfectă |

### Steps

1. **en:** **Choose online**: Browse the collections and save the dresses you love.
   - **ua:** **Оберіть онлайн**: Перегляньте колекції та збережіть сукні, які вам сподобалися.
   - **ru:** **Выберите онлайн**: Посмотрите коллекции и сохраните платья, которые вам понравились.
   - **ro:** **Alegeți online**: Răsfoiți colecțiile și salvați rochiile care vă plac.
2. **en:** **Book a fitting**: Choose a convenient time and bring someone close to you.
   - **ua:** **Запишіться на примірку**: Оберіть зручний час і приходьте з близькою людиною.
   - **ru:** **Запишитесь на примерку**: Выберите удобное время и приходите с близким человеком.
   - **ro:** **Programați o probă**: Alegeți o oră convenabilă și veniți cu cineva drag.
3. **en:** **Try on in the salon**: We'll help you find the silhouette that feels like you.
   - **ua:** **Приміряйте в салоні**: Ми допоможемо знайти силует, у якому ви почуватиметеся собою.
   - **ru:** **Примерьте в салоне**: Мы поможем найти силуэт, в котором вы почувствуете себя собой.
   - **ro:** **Probați în salon**: Vă ajutăm să găsiți silueta în care vă regăsiți.
4. **en:** **Tailored to you**: We adjust the dress to your measurements, ready for the big day.
   - **ua:** **Підгонка під вас**: Ми підганяємо сукню за вашими мірками, щоб вона була готова до великого дня.
   - **ru:** **Подгонка под вас**: Мы подгоняем платье по вашим меркам, чтобы оно было готово к важному дню.
   - **ro:** **Ajustată pentru dumneavoastră**: Ajustăm rochia după măsurile dumneavoastră, gata pentru ziua cea
     mare.
