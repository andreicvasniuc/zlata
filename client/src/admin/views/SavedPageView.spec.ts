import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VueWrapper } from '@vue/test-utils'
import { currentLocale } from '@shared/api'
import { savedPageApi } from '@shared/api/resources/savedPage'
import SavedPageView from './SavedPageView.vue'
import { byTestId, flush, mountWithPlugins, setValue } from '../test/helpers'

vi.mock('@shared/api/resources/savedPage', () => ({ savedPageApi: { get: vi.fn(), update: vi.fn() } }))

// views stay subscribed to the shared locale, so each one is unmounted after its test
const mounted: VueWrapper[] = []
const mountView = () => {
  const { wrapper } = mountWithPlugins(SavedPageView)
  mounted.push(wrapper)
}

const intro = () => document.getElementById('saved-page-intro') as HTMLTextAreaElement

beforeEach(() => {
  vi.clearAllMocks()
  currentLocale.value = 'en'
  vi.mocked(savedPageApi.get).mockResolvedValue({ intro: 'Saved on this device' })
})
afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
})

describe('SavedPageView', () => {
  it('shows the intro of the current language', async () => {
    mountView()
    await flush()

    expect(document.body.textContent).toContain('Saved page')
    expect(document.querySelector('label[for="saved-page-intro"]')?.textContent).toBe('Intro')
    expect(intro().value).toBe('Saved on this device')
  })

  it('saves the edited intro', async () => {
    vi.mocked(savedPageApi.update).mockResolvedValue({})
    mountView()
    await flush()

    setValue(intro(), 'Book a fitting')
    await flush()
    byTestId('saved-page-form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await flush()

    expect(savedPageApi.update).toHaveBeenCalledWith({ intro: 'Book a fitting' })
  })

  it('loads the intro of another language when it is chosen', async () => {
    mountView()
    await flush()
    vi.mocked(savedPageApi.get).mockResolvedValue({ intro: 'Збережені' })

    currentLocale.value = 'ua'
    await flush()

    expect(savedPageApi.get).toHaveBeenCalledTimes(2)
    expect(intro().value).toBe('Збережені')
  })

  it('starts empty when the intro is not set', async () => {
    vi.mocked(savedPageApi.get).mockResolvedValue({ intro: null })
    mountView()
    await flush()

    expect(intro().value).toBe('')
  })

  it('keeps the form when the intro fails to load', async () => {
    vi.mocked(savedPageApi.get).mockRejectedValue(new Error('boom'))
    mountView()
    await flush()

    expect(intro().value).toBe('')
  })
})
