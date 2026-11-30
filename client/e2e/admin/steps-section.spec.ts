import { expect, test } from '@playwright/test'
import { open, PREFIX, signInWithToken, toast, token } from './support'

test.skip(!token, 'set E2E_ADMIN_TOKEN (see support.ts)')

const auth = () => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' })

interface Step {
  _id?: { $oid: string }
  title: string | null
  text: string | null
}

interface Section {
  eyebrow: string | null
  heading: string | null
  published: boolean | null
  steps: Step[]
}

// Adds a step and edits the heading in the admin, checks both on the home page, unpublishes the section and checks that
// it is gone, then puts the original section back.
test.describe.serial('home page: steps section', () => {
  const stamp = Date.now().toString(36)
  const heading = `${PREFIX}heading-${stamp}`
  const stepTitle = `${PREFIX}step-${stamp}`
  let original: Section | undefined

  test.beforeAll(async ({ request }) => {
    original = (await (await request.get('/en/admin/steps_section', { headers: auth() })).json()) as Section
  })

  test.afterAll(async ({ request }) => {
    // the original section back, also when a test failed halfway: the steps keep their ids, so the other languages
    // keep their texts
    if (!original) return
    await request.patch('/en/admin/steps_section', {
      headers: auth(),
      data: {
        steps_section: {
          eyebrow: original.eyebrow ?? '',
          heading: original.heading ?? '',
          published: !!original.published,
          steps: original.steps.map((step) => ({ id: step._id?.$oid, title: step.title ?? '', text: step.text ?? '' })),
        },
      },
    })
  })

  test.beforeEach(({ page }) => signInWithToken(page))

  test('add a step and edit the heading in the admin', async ({ page }) => {
    await open(page, '/steps-section')
    await expect(page.getByRole('heading', { name: 'Steps section', level: 1 })).toBeVisible()

    await page.getByTestId('add-step').click()
    const cards = page.getByTestId('step-card')
    const last = cards.last()
    await last.getByTestId('step-title').fill(stepTitle)
    await last.getByTestId('step-text').fill('Added by the e2e test')
    await page.getByLabel('Heading', { exact: true }).fill(heading)
    await page.getByLabel('published').check()
    await page.getByTestId('steps-section-save').click()

    await expect(toast(page)).toContainText('steps section was saved')
  })

  test('the home page shows the new step and heading', async ({ page }) => {
    await page.goto('/en')

    const section = page.getByTestId('steps-section')
    await expect(section).toBeVisible()
    await expect(section.getByRole('heading', { name: heading })).toBeVisible()
    const steps = section.getByTestId('steps-item')
    await expect(steps.last().getByRole('heading', { name: stepTitle })).toBeVisible()
    await expect(steps.last().locator('.steps-number')).toHaveText(String(await steps.count()).padStart(2, '0'))
  })

  test('unpublishing hides the section on the home page', async ({ page }) => {
    await open(page, '/steps-section')
    await page.getByLabel('published').uncheck()
    await page.getByTestId('steps-section-save').click()
    await expect(toast(page)).toContainText('steps section was saved')

    await page.goto('/en')
    await expect(page.getByTestId('steps-section')).toHaveCount(0)
  })
})
