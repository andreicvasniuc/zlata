import { expect, test } from '@playwright/test'
import { cleanup, open, signInWithToken, toast, token, uniqueName } from './support'

test.skip(!token, 'set E2E_ADMIN_TOKEN (see support.ts)')

const auth = () => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' })

interface Texts {
  details_text: string | null
  delivery_text: string | null
}

// Edits the site-wide texts in the admin, checks that a product without a details text of its own shows both, and puts
// the original texts back.
test.describe.serial('product page texts', () => {
  const collectionName = uniqueName('info-collection')
  const productName = uniqueName('info-product')
  const stamp = Date.now().toString(36)
  const details = `E2E default fabric text ${stamp}`
  const delivery = `E2E delivery text ${stamp}`
  let original: Texts | undefined
  let productPath = ''
  let collectionSlug = ''
  let productSlug = ''

  test.beforeAll(async ({ request }) => {
    await cleanup(request)
    original = (await (await request.get('/en/admin/product_info', { headers: auth() })).json()) as Texts

    const collection = (await (
      await request.post('/en/admin/collections', {
        headers: auth(),
        data: { collection: { name: collectionName, published: true } },
      })
    ).json()) as { slug: string }
    const product = (await (
      await request.post(`/en/admin/collections/${collection.slug}/products`, {
        headers: auth(),
        data: { product: { name: productName, published: true } },
      })
    ).json()) as { slug: string }
    collectionSlug = collection.slug
    productSlug = product.slug
    productPath = `/en/${collectionSlug}/${productSlug}`
  })

  test.afterAll(async ({ request }) => {
    await cleanup(request)
    // the original texts back, also when a test failed halfway
    if (original) {
      await request.put('/en/admin/product_info', {
        headers: auth(),
        data: {
          product_info: { details_text: original.details_text ?? '', delivery_text: original.delivery_text ?? '' },
        },
      })
    }
  })

  test.beforeEach(({ page }) => signInWithToken(page))

  test('edit the default details text and the delivery text in the admin', async ({ page }) => {
    await open(page, '/product-info')
    await expect(page.getByRole('heading', { name: 'Product page texts' })).toBeVisible()
    await expect(page.getByRole('textbox')).toHaveCount(2)

    await page.getByLabel('Default details & fabric').fill(details)
    await page.getByLabel('Delivery & payment').fill(delivery)
    await page.getByTestId('product-info-save').click()
    await expect(toast(page)).toContainText('The product page texts were saved')
  })

  test('a product without its own details text shows both texts, collapsed', async ({ page }) => {
    await page.goto(productPath)

    for (const [testId, title, text] of [
      ['details_text', 'Details & Fabric', details],
      ['delivery_text', 'Delivery & Payment', delivery],
    ] as const) {
      const section = page.getByTestId(testId)
      await expect(section).toBeVisible()
      await expect(section).not.toHaveAttribute('open', '')
      await expect(section.getByText(text)).toBeHidden()

      await section.getByText(title).click()
      await expect(section).toHaveAttribute('open', '')
      await expect(section.getByText(text)).toBeVisible()
    }
  })

  test('the own details text of a product wins over the default, the delivery text stays', async ({ page, request }) => {
    const own = 'E2E own fabric text'
    const response = await request.put(`/en/admin/collections/${collectionSlug}/products/${productSlug}`, {
      headers: auth(),
      data: { product: { details_text: own } },
    })
    expect(response.ok()).toBeTruthy()

    await page.goto(productPath)
    await page.getByTestId('details_text').getByText('Details & Fabric').click()
    await expect(page.getByTestId('details_text').getByText(own)).toBeVisible()
    await expect(page.getByText(details)).toHaveCount(0)
    await expect(page.getByTestId('delivery_text')).toBeVisible()
  })
})
