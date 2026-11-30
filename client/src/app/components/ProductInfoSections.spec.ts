import { afterEach, describe, expect, it } from 'vitest'
import type { Locale, ProductInfo } from '@shared/types'
import { mountWithApp } from '../test/helpers'
import ProductInfoSections from './ProductInfoSections.vue'

const defaults: ProductInfo = { details_text: 'Default fabric', delivery_text: 'Default delivery' }

afterEach(() => document.body.replaceChildren())

async function mountSections(texts: ProductInfo, withDefaults: ProductInfo = defaults, locale: Locale = 'en') {
  const { wrapper } = await mountWithApp(ProductInfoSections, { props: { texts, defaults: withDefaults }, locale })
  return wrapper
}

const text = (wrapper: Awaited<ReturnType<typeof mountSections>>, field: string) =>
  wrapper.get(`[data-testid="${field}"] .info-text`).text()
const exists = (wrapper: Awaited<ReturnType<typeof mountSections>>, field: string) =>
  wrapper.find(`[data-testid="${field}"]`).exists()

describe('ProductInfoSections: Details & Fabric', () => {
  it('shows the details text of the product', async () => {
    const wrapper = await mountSections({ details_text: 'Silk and lace' })

    expect(text(wrapper, 'details_text')).toBe('Silk and lace')
  })

  it('uses the default details text when the text of the product is empty', async () => {
    for (const empty of ['', '   ', null, undefined]) {
      const wrapper = await mountSections({ details_text: empty })
      expect(text(wrapper, 'details_text')).toBe('Default fabric')
    }
  })

  it('is hidden when the product and the default have no text', async () => {
    const wrapper = await mountSections({ details_text: '' }, { details_text: '', delivery_text: 'Default delivery' })

    expect(exists(wrapper, 'details_text')).toBe(false)
    expect(exists(wrapper, 'delivery_text')).toBe(true)
  })

  it('keeps the line breaks of a text', async () => {
    const wrapper = await mountSections({ details_text: 'Line one\nLine two' })

    expect(text(wrapper, 'details_text')).toBe('Line one\nLine two')
  })
})

describe('ProductInfoSections: Delivery & Payment', () => {
  it('shows the site-wide delivery text', async () => {
    const wrapper = await mountSections({ details_text: 'Silk and lace' })

    expect(text(wrapper, 'delivery_text')).toBe('Default delivery')
  })

  it('is hidden when the site-wide text is empty', async () => {
    for (const empty of ['', '   ', null, undefined]) {
      const wrapper = await mountSections({ details_text: 'Silk and lace' }, { delivery_text: empty })
      expect(exists(wrapper, 'delivery_text')).toBe(false)
      expect(exists(wrapper, 'details_text')).toBe(true)
    }
  })
})

describe('ProductInfoSections', () => {
  it('renders nothing when there are no texts at all', async () => {
    const wrapper = await mountSections({}, {})

    expect(exists(wrapper, 'info-sections')).toBe(false)
  })

  it('shows only the details text of the product when the defaults failed to load', async () => {
    const { wrapper } = await mountWithApp(ProductInfoSections, { props: { texts: { details_text: 'Own' } } })

    expect(wrapper.findAll('details')).toHaveLength(1)
    expect(text(wrapper, 'details_text')).toBe('Own')
  })

  it('starts with both sections collapsed, and each one opens on its own', async () => {
    const wrapper = await mountSections({})
    const sections = wrapper.findAll('details')

    expect(sections).toHaveLength(2)
    expect(sections.every((section) => !section.element.open)).toBe(true)

    sections[1]!.element.open = true
    expect(sections.map((section) => section.element.open)).toEqual([false, true])
  })

  it('titles the sections in the language of the page', async () => {
    const english = await mountSections({})
    expect(english.findAll('summary').map((summary) => summary.text().replace(/\s+/g, ' ').trim())).toEqual([
      'Details & Fabric',
      'Delivery & Payment',
    ])

    const ukrainian = await mountSections({}, defaults, 'ua')
    expect(ukrainian.get('summary').text()).toBe('Деталі та тканина')
  })
})
