import { expect, test } from '@playwright/test'
import {
  LOCALES,
  findCatalog,
  htmlLang,
  messages,
  pageTitle,
  seoTitle,
  stubExternalImages,
  type Locale,
} from './helpers'

// Smoke tests of the new public site against the Vite dev server and the Rails API with the local data copy:
//   E2E_BASE_URL=http://localhost:5175 pnpm exec playwright test e2e/public
// The handover tests use the pages of Rails itself (E2E_SHELL_URL, default http://localhost:3000), with the built app.

type Catalog = Awaited<ReturnType<typeof findCatalog>>
let catalog: Catalog

const collectionTitle = (locale: Locale) => seoTitle(locale, 'SEO_COLLECTION_TITLE', { name: catalog.collectionName })

test.beforeAll(async ({ request }) => {
  catalog = await findCatalog(request)
})

test.beforeEach(async ({ page }) => {
  await stubExternalImages(page)
})

for (const locale of LOCALES) {
  test.describe(`locale ${locale}`, () => {
    const text = messages[locale]

    test('home: slider, top dresses, menu and footer', async ({ page }) => {
      await page.goto(`/${locale}`)

      await expect(page).toHaveTitle(seoTitle(locale, 'SEO_HOME_TITLE'))
      await expect(page.locator('html')).toHaveAttribute('lang', htmlLang(locale))
      await expect(page.locator('.slide-carousel .embla__slide').first()).toBeVisible()
      await expect(page.getByRole('heading', { level: 2, name: text.TOP_DRESSES })).toBeVisible()
      await expect(page.locator('.top-products .portfolio-item figure').first()).toBeVisible()
      await expect(page.locator('.main-menu a').nth(1)).toHaveText(text.COLLECTIONS as string)
      await expect(page.locator('.fh5co-social-icons li').first()).toBeVisible()
    })

    test('collections and accessories list their collections', async ({ page }) => {
      await page.goto(`/${locale}/collections`)
      await expect(page).toHaveTitle(seoTitle(locale, 'SEO_COLLECTIONS_TITLE'))
      await expect(page.locator('.page-band h1')).toHaveText(text.ALL_COLLECTIONS as string)
      await expect(page.locator('.breadcrumb li')).toHaveCount(2)
      await expect(page.locator('.portfolio-item figure').first()).toBeVisible()

      await page.goto(`/${locale}/accessories`)
      await expect(page).toHaveTitle(seoTitle(locale, 'SEO_ACCESSORIES_TITLE'))
      await expect(page.locator('.page-band h1')).toHaveText(text.ALL_ACCESSORIES as string)
    })

    test('a collection lists its products', async ({ page }) => {
      await page.goto(`/${locale}/${catalog.collection}`)

      await expect(page).toHaveTitle(collectionTitle(locale))
      await expect(page.locator('.page-band h1')).toHaveText(catalog.collectionName)
      await expect(page.locator('.portfolio-item')).toHaveCount(catalog.productCount)
      await expect(page.locator('.breadcrumb li').last()).toHaveText(catalog.collectionName)
    })

    test('a product shows its details and gallery', async ({ page }) => {
      await page.goto(`/${locale}/${catalog.collection}/${catalog.product}`)

      const names = { name: catalog.productName, collection: catalog.collectionName }
      await expect(page).toHaveTitle(seoTitle(locale, 'SEO_PRODUCT_TITLE', names))
      await expect(page.locator('.info h1')).toHaveText(catalog.productName)
      await expect(page.locator('.breadcrumb li')).toHaveCount(4)
      await expect(page.locator('.extra-fields')).toBeVisible()
    })

    test('contacts: form and contact groups', async ({ page }) => {
      await page.goto(`/${locale}/contacts`)

      await expect(page).toHaveTitle(seoTitle(locale, 'SEO_CONTACTS_TITLE'))
      await expect(page.getByPlaceholder(text.NAME as string)).toBeVisible()
      await expect(page.getByRole('button', { name: text.SEND as string })).toBeDisabled()
      await expect(page.locator('.contact-card').first()).toBeVisible()
    })

    test('an unknown collection shows the not-found state', async ({ page }) => {
      await page.goto(`/${locale}/no-such-collection-xyz`)

      await expect(page).toHaveTitle(pageTitle(locale, 'NOT_FOUND'))
      await expect(page.getByText(text.NOT_FOUND_TEXT as string)).toBeVisible()
    })
  })
}

test.describe('language', () => {
  test('the URL alone says the language: its prefix, or Ukrainian without one', async ({ page, context, baseURL }) => {
    // saved by the old site
    await context.addCookies([{ name: 'NG_TRANSLATE_LANG_KEY', value: 'ru', url: String(baseURL) }])

    await page.goto('/contacts')
    await expect(page).toHaveTitle(seoTitle('ua', 'SEO_CONTACTS_TITLE'))

    await page.goto('/ro/contacts')
    await expect(page).toHaveTitle(seoTitle('ro', 'SEO_CONTACTS_TITLE'))

    // a visit in another language does not change what an unprefixed URL opens
    await page.goto('/contacts')
    await expect(page).toHaveTitle(seoTitle('ua', 'SEO_CONTACTS_TITLE'))
  })

  test('the Ukrainian link opens in Ukrainian in a new tab too', async ({ page, context }) => {
    await page.goto(`/en/${catalog.collection}`)
    const href = await page.locator('.site-header-desktop .language-selector a[data-locale="ua"]').getAttribute('href')

    const tab = await context.newPage()
    await tab.goto(href!)
    await expect(tab).toHaveTitle(collectionTitle('ua'))
    await expect(tab.locator('html')).toHaveAttribute('lang', 'uk')
  })

  test('the language selector reloads the page in the chosen language, with the locale in the URL', async ({
    page,
  }) => {
    await page.goto(`/ua/${catalog.collection}`)
    await page.locator('.site-header-desktop .language-selector a[data-locale="en"]').click()

    await expect(page).toHaveURL(new RegExp(`/en/${catalog.collection}$`))
    await expect(page.locator('.breadcrumb a').nth(1)).toHaveText(messages.en.ALL_COLLECTIONS as string)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('Ukrainian is linked at the unprefixed URL and marked up as "uk"', async ({ page }) => {
    await page.goto(`/en/${catalog.collection}`)
    const ukrainian = page.locator('.site-header-desktop .language-selector a[data-locale="ua"]')
    await expect(ukrainian).toHaveAttribute('href', `/${catalog.collection}`)

    await ukrainian.click()

    await expect(page).toHaveURL(new RegExp(`/${catalog.collection}$`))
    await expect(page.locator('html')).toHaveAttribute('lang', 'uk')
  })

  test('internal links keep the locale prefix', async ({ page }) => {
    await page.goto('/ro/collections')
    await page.locator('.portfolio-item a').first().click()

    await expect(page).toHaveURL(/\/ro\/[^/]+$/)
    await expect(page.locator('.breadcrumb a').nth(1)).toHaveText(messages.ro.ALL_COLLECTIONS as string)
  })
})

// The Vite dev server sends no server content, so the handover is checked on the pages that Rails renders.
test.describe('handover from the server page', () => {
  test.use({ baseURL: process.env.E2E_SHELL_URL ?? 'http://localhost:3000' })

  test('the app takes over with the same title and heading', async ({ page }) => {
    const path = `/en/${catalog.collection}`
    expect(await (await page.request.get(path)).text()).toContain('id="server-content"')

    await page.goto(path)

    await expect(page.locator('#server-content')).toHaveCount(0)
    await expect(page.locator('.page-band h1')).toHaveText(catalog.collectionName)
    await expect(page).toHaveTitle(collectionTitle('en'))
  })

  test('the server page stays, with its title, when the data fails to load', async ({ page }) => {
    await page.route('**/api/collections/**', (route) => route.fulfill({ status: 500, body: 'oops' }))
    const failure = page.waitForResponse((response) => response.url().includes('/api/collections/'))

    await page.goto(`/en/${catalog.collection}`)
    await failure

    // the app is removed, and what Rails rendered is all there is
    await expect(page.locator('#app > div:not(#server-content)')).toHaveCount(0)
    await expect(page.locator('#server-content h1')).toHaveText(catalog.collectionName)
    await expect(page).toHaveTitle(collectionTitle('en'))
    await expect(page.getByText(messages.en.NOT_FOUND_TEXT as string)).toHaveCount(0)
  })
})

test.describe('a server page that stays, on a phone', () => {
  test.use({ baseURL: process.env.E2E_SHELL_URL ?? 'http://localhost:3000', viewport: { width: 375, height: 812 } })

  test('has a menu', async ({ page }) => {
    await page.route('**/api/products/top_list', (route) => route.fulfill({ status: 500, body: 'oops' }))
    await page.goto('/en')
    await expect(page.locator('#app > div:not(#server-content)')).toHaveCount(0)

    await page.locator('.server-menu summary').click()
    await page.locator('.server-menu a', { hasText: messages.en.ACCESSORIES as string }).click()

    await expect(page).toHaveURL(/\/en\/accessories$/)
  })

  test('keeps the contact form when only the contact list fails', async ({ page }) => {
    await page.route('**/api/contact_groups**', (route) => route.fulfill({ status: 500, body: 'oops' }))
    await page.goto('/en/contacts')

    await expect(page.locator('#server-content')).toHaveCount(0)
    await expect(page.getByPlaceholder(messages.en.NAME as string)).toBeVisible()
    await expect(page.locator('.contact-card').first()).toBeVisible()
  })
})

test.describe('navigation', () => {
  test('previous / next walk through the products of the collection', async ({ page }) => {
    test.skip(catalog.productCount < 2, 'needs a collection with two published products')
    await page.goto(`/${catalog.collection}/${catalog.product}`)
    const position = page.locator('.navigation .position')
    await expect(position).toHaveText(new RegExp(`^[0-9]+ / ${catalog.productCount}$`))
    const current = Number.parseInt((await position.textContent()) ?? '', 10)

    // go forward, or back from the last product
    const forward = current < catalog.productCount
    await page.locator(`.navigation a.${forward ? 'arrow-right' : 'arrow-left'}`).click()

    await expect(position).toHaveText(`${forward ? current + 1 : current - 1} / ${catalog.productCount}`)
    await expect(page).not.toHaveURL(new RegExp(`/${catalog.product}$`))
  })

  test('the desktop menu is flat and marks the current page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/ua/contacts')

    await expect(page.locator('.main-menu a')).toHaveCount(4)
    await expect(page.locator('.main-menu li.active a')).toHaveText(messages.ua.CONTACTS as string)
    await expect(page.locator('.site-header-desktop .language-selector a')).toHaveText(['EN', 'UA', 'RO', 'RU'])
  })

  test('Collections stays highlighted on a dress page', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`/${catalog.collection}/${catalog.product}`)

    await expect(page.locator('.main-menu li.active')).toHaveCount(1)
  })

  test('the header stays on screen after scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 700 })
    await page.goto(`/${catalog.collection}`)

    await page.evaluate(() => window.scrollTo(0, 400))
    await expect(page.locator('.site-header')).toBeInViewport()
  })

  test('the product page has no heading banner: the gown starts right below the header', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(`/${catalog.collection}/${catalog.product}`)

    await expect(page.locator('.page-band.compact')).toBeVisible()
    await expect(page.locator('.gallery a').first()).toBeInViewport()
  })

  test('the product page has an inquiry action that prefills the contact form', async ({ page }) => {
    await page.goto(`/en/${catalog.collection}/${catalog.product}`)
    await page.locator('.info .inquire').click()

    await expect(page).toHaveURL(/\/en\/contacts\?product=/)
    await expect(page.locator('#message')).toHaveValue(new RegExp(catalog.productName))
  })
})

test.describe('mobile', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('the menu is a slide-over drawer that closes with Escape and on the backdrop', async ({ page }) => {
    await page.goto('/ua/contacts')
    await expect(page.locator('.main-menu')).toBeHidden()

    await page.locator('.menu-button').click()
    await expect(page.locator('#mobile-menu')).toBeVisible()
    await expect(page.locator('#mobile-menu a', { hasText: messages.ua.HOME as string })).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.locator('#mobile-menu')).toBeHidden()

    await page.locator('.menu-button').click()
    await page.locator('.drawer-backdrop').click({ position: { x: 360, y: 400 } })
    await expect(page.locator('#mobile-menu')).toBeHidden()
  })

  test('choosing a destination closes the drawer', async ({ page }) => {
    await page.goto('/ua/contacts')
    await page.locator('.menu-button').click()
    await page.locator('#mobile-menu a', { hasText: messages.ua.ACCESSORIES as string }).click()

    await expect(page).toHaveURL(/\/ua\/accessories$/)
    await expect(page.locator('#mobile-menu')).toBeHidden()
  })
})

test.describe('contact form', () => {
  const fill = async (page: import('@playwright/test').Page, locale: Locale) => {
    const text = messages[locale]
    await page.getByPlaceholder(text.NAME as string).fill('Anna Test')
    await page.getByPlaceholder(text.EMAIL as string).fill('anna@example.com')
    await page.getByPlaceholder(text.PHONE as string).fill('+380501234567')
    await page.getByPlaceholder(text.MESSAGE as string).fill('Hello from the e2e test')
  }

  test('validates, posts the message and confirms it (the request is stubbed: no mail is sent)', async ({ page }) => {
    const posted: unknown[] = []
    await page.route('**/api/contacts/send_form', async (route) => {
      posted.push(route.request().postDataJSON())
      await route.fulfill({ json: { contact: {} } })
    })
    await page.goto('/en/contacts')

    const send = page.getByRole('button', { name: messages.en.SEND as string })
    await expect(send).toBeDisabled()
    await page.getByPlaceholder(messages.en.EMAIL as string).fill('anna@')
    await page.getByPlaceholder(messages.en.EMAIL as string).blur()
    await expect(page.getByText(messages.en.EMAIL_INVALID as string)).toBeVisible()

    await fill(page, 'en')
    await expect(send).toBeEnabled()
    await send.click()

    await expect(page.getByText(messages.en.MESSAGE_SENT as string)).toBeVisible()
    expect(posted).toEqual([
      {
        contact: {
          name: 'Anna Test',
          email: 'anna@example.com',
          phone: '+380501234567',
          message: 'Hello from the e2e test',
        },
      },
    ])
    await expect(page.getByPlaceholder(messages.en.NAME as string)).toHaveValue('')
  })

  test('shows an error and keeps the text when sending fails', async ({ page }) => {
    await page.route('**/api/contacts/send_form', (route) => route.fulfill({ status: 500, body: 'oops' }))
    await page.goto('/ua/contacts')
    await fill(page, 'ua')
    await page.getByRole('button', { name: messages.ua.SEND as string }).click()

    await expect(page.getByText(messages.ua.MESSAGE_FAILED as string)).toBeVisible()
    await expect(page.getByPlaceholder(messages.ua.NAME as string)).toHaveValue('Anna Test')
  })
})

test.describe('product gallery', () => {
  test('opens the pictures in a lightbox', async ({ page }) => {
    await page.goto(`/${catalog.collection}/${catalog.product}`)
    await expect(page.locator('.info h1')).toBeVisible()
    test.skip((await page.locator('.gallery a').count()) === 0, 'the product has no pictures')

    await page.locator('.gallery a').first().locator('img').click()
    await expect(page.locator('.pswp--open')).toBeVisible()
    // Escape is ignored while PhotoSwipe is still opening, so keep pressing it until it closes
    await expect(async () => {
      await page.keyboard.press('Escape')
      await expect(page.locator('.pswp--open')).toHaveCount(0, { timeout: 1000 })
    }).toPass()
  })
})
