import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VueWrapper } from '@vue/test-utils'
import { currentLocale } from '@shared/api'
import { productInfoApi } from '@shared/api/resources/productInfo'
import ProductInfoView from './ProductInfoView.vue'
import { byTestId, flush, mountWithPlugins, setValue } from '../test/helpers'

vi.mock('@shared/api/resources/productInfo', () => ({ productInfoApi: { get: vi.fn(), update: vi.fn() } }))

// views stay subscribed to the shared locale, so each one is unmounted after its test
const mounted: VueWrapper[] = []
const mountView = () => {
  const { wrapper } = mountWithPlugins(ProductInfoView)
  mounted.push(wrapper)
}

const field = (name: string) => document.getElementById(`info-${name}`) as HTMLTextAreaElement

beforeEach(() => {
  vi.clearAllMocks()
  currentLocale.value = 'en'
  vi.mocked(productInfoApi.get).mockResolvedValue({ details_text: 'Fabric', delivery_text: null })
})
afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
})

describe('ProductInfoView', () => {
  it('shows the two texts of the current language', async () => {
    mountView()
    await flush()

    expect(document.body.textContent).toContain('Product page texts')
    expect(document.querySelector('label[for="info-details_text"]')?.textContent).toBe('Default details & fabric')
    expect(document.querySelector('label[for="info-delivery_text"]')?.textContent).toBe('Delivery & payment')
    expect(field('details_text').value).toBe('Fabric')
    expect(field('delivery_text').value).toBe('')
  })

  it('has no field for a fitting text', async () => {
    mountView()
    await flush()

    expect(document.querySelectorAll('textarea')).toHaveLength(2)
  })

  it('saves the edited texts', async () => {
    vi.mocked(productInfoApi.update).mockResolvedValue({})
    mountView()
    await flush()

    setValue(field('delivery_text'), 'Ask us about delivery')
    await flush()
    byTestId('product-info-form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await flush()

    expect(productInfoApi.update).toHaveBeenCalledWith({
      details_text: 'Fabric',
      delivery_text: 'Ask us about delivery',
    })
  })

  it('loads the texts of another language when it is chosen', async () => {
    mountView()
    await flush()
    vi.mocked(productInfoApi.get).mockResolvedValue({ details_text: 'Тканина', delivery_text: 'Доставка' })

    currentLocale.value = 'ua'
    await flush()

    expect(productInfoApi.get).toHaveBeenCalledTimes(2)
    expect(field('details_text').value).toBe('Тканина')
    expect(field('delivery_text').value).toBe('Доставка')
  })

  it('keeps the form when the texts fail to load', async () => {
    vi.mocked(productInfoApi.get).mockRejectedValue(new Error('boom'))
    mountView()
    await flush()

    expect(field('details_text').value).toBe('')
  })
})
