import { expect, test } from '@playwright/test'
import { open, PREFIX, signInWithToken, toast, token } from './support'

test.skip(!token, 'set E2E_ADMIN_TOKEN (see support.ts)')

const auth = () => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' })

interface Tile {
  _id?: { $oid: string }
  image_url: string | null
  post_url: string | null
  alt: string | null
}

interface Section {
  heading: string | null
  link_label: string | null
  published: boolean | null
  tiles: Tile[]
}

// Adds a tile in the admin, checks it on the home page, unpublishes the section and checks that it is gone, then puts the
// original section back.
test.describe.serial('home page: Instagram section', () => {
  const stamp = Date.now().toString(36)
  const alt = `${PREFIX}tile-${stamp}`
  // a data URL is not allowed, so the picture is a real address that the page only has to point at
  const imageUrl = `https://example.com/${PREFIX}${stamp}.jpg`
  const postUrl = `https://www.instagram.com/p/${PREFIX}${stamp}/`
  let original: Section | undefined

  test.beforeAll(async ({ request }) => {
    original = (await (await request.get('/en/admin/instagram_section', { headers: auth() })).json()) as Section
  })

  test.afterAll(async ({ request }) => {
    // the original section back, also when a test failed halfway: the tiles keep their ids, so the other languages keep
    // their texts
    if (!original) return
    await request.patch('/en/admin/instagram_section', {
      headers: auth(),
      data: {
        instagram_section: {
          heading: original.heading ?? '',
          link_label: original.link_label ?? '',
          published: !!original.published,
          tiles: original.tiles.map((tile) => ({
            id: tile._id?.$oid,
            image_url: tile.image_url ?? '',
            post_url: tile.post_url ?? '',
            alt: tile.alt ?? '',
          })),
        },
      },
    })
  })

  test.beforeEach(({ page }) => signInWithToken(page))

  test('add a tile in the admin', async ({ page }) => {
    await open(page, '/instagram-section')
    await expect(page.getByRole('heading', { name: 'Instagram section', level: 1 })).toBeVisible()

    await page.getByTestId('add-tile').click()
    const last = page.getByTestId('tile-card').last()
    await last.getByTestId('tile-image-url').fill(imageUrl)
    await last.getByTestId('tile-post-url').fill(postUrl)
    await last.getByTestId('tile-alt').fill(alt)
    await page.getByLabel('published').check()
    await page.getByTestId('instagram-section-save').click()

    await expect(toast(page)).toContainText('Instagram section was saved')
  })

  test('the home page shows the new tile', async ({ page }) => {
    await page.goto('/en')

    const section = page.getByTestId('instagram-section')
    await expect(section).toBeVisible()
    // only the first 6 tiles are shown, so the new one is there when the section had fewer than 6 before
    if ((original?.tiles.filter((tile) => tile.image_url).length ?? 0) < 6) {
      const tile = section.getByRole('link', { name: alt })
      await expect(tile).toHaveAttribute('href', postUrl)
      await expect(tile).toHaveAttribute('target', '_blank')
    }
  })

  test('the tile is not accepted with a javascript: link', async ({ page }) => {
    await open(page, '/instagram-section')
    await page.getByTestId('add-tile').click()
    await page.getByTestId('tile-card').last().getByTestId('tile-image-url').fill('javascript:alert(1)')

    await expect(page.getByTestId('tile-url-error')).toBeVisible()
    await expect(page.getByTestId('instagram-section-save')).toBeDisabled()
  })

  test('unpublishing hides the section on the home page', async ({ page }) => {
    await open(page, '/instagram-section')
    await page.getByLabel('published').uncheck()
    await page.getByTestId('instagram-section-save').click()
    await expect(toast(page)).toContainText('Instagram section was saved')

    await page.goto('/en')
    await expect(page.getByTestId('instagram-section')).toHaveCount(0)
  })
})
