import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { FetchError } from '@shared/api'
import type { Collection, Product } from '@shared/types'
import { mountWithApp } from '../test/helpers'
import SavedView from './SavedView.vue'

const api = vi.hoisted(() => ({ collectionsApi: { get: vi.fn() }, savedPageApi: { get: vi.fn() } }))
vi.mock('@shared/api/resources/public', () => api)

const product = (id: string, overrides: Partial<Product> = {}): Product => ({
  id,
  name: id.toUpperCase(),
  slug: id,
  published: true,
  size_ids: [],
  color_ids: [],
  images: [],
  cover_image: { id: `${id}-cover`, url: `${id}.jpg`, is_cover: true },
  ...overrides,
})

const collections: Record<string, Collection> = {
  queen: {
    id: 'q',
    name: 'Queen',
    slug: 'queen',
    published: true,
    products_count: 3,
    products: [
      product('anna', { price: 1200, currency: 'EUR' }),
      product('boris', { published: false }),
      product('clara'),
    ],
  },
  king: { id: 'k', name: 'King', slug: 'king', published: true, products_count: 1, products: [product('dora')] },
}

const save = (...items: [string, string, string][]) =>
  localStorage.setItem(
    'zlata.wishlist',
    JSON.stringify(items.map(([id, collection, slug]) => ({ id, collection, slug }))),
  )

const stored = () => JSON.parse(localStorage.getItem('zlata.wishlist') ?? '[]') as { id: string }[]

beforeEach(() => {
  localStorage.clear()
  api.savedPageApi.get.mockResolvedValue({ saved_page: { intro: 'Dresses you saved on this device.' } })
  api.collectionsApi.get.mockImplementation(async (slug: string) => {
    const collection = collections[slug]
    if (!collection) throw Object.assign(new FetchError('404'), { status: 404 })
    return { collection }
  })
})
afterEach(() => {
  vi.clearAllMocks()
  document.body.replaceChildren()
})

describe('saved page', () => {
  it('lists the saved products, the latest first, with links and prices', async () => {
    save(['anna', 'queen', 'anna'], ['dora', 'king', 'dora'])
    const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

    expect(wrapper.findAll('.portfolio-item h3').map((title) => title.text())).toEqual(['DORA', 'ANNA'])
    expect(wrapper.findAll('.portfolio-item > a').map((link) => link.attributes('href'))).toEqual([
      '/king/dora',
      '/queen/anna',
    ])
    expect(wrapper.findAll('.portfolio-item .price').map((price) => price.text())).toEqual([
      expect.stringContaining('1'),
    ])
    expect(document.title).toBe('Saved dresses | Zlata wedding fashion')
  })

  it('reads every collection once, however many of its products are saved', async () => {
    save(['anna', 'queen', 'anna'], ['clara', 'queen', 'clara'])
    await mountWithApp(SavedView, { path: '/saved' })

    expect(api.collectionsApi.get).toHaveBeenCalledTimes(1)
    expect(api.collectionsApi.get).toHaveBeenCalledWith('queen')
  })

  it('keeps the language prefix in its links', async () => {
    save(['anna', 'queen', 'anna'])
    const { wrapper } = await mountWithApp(SavedView, { path: '/ro/saved' })

    expect(wrapper.get('.portfolio-item > a').attributes('href')).toBe('/ro/queen/anna')
  })

  it('finds a product by its id when its slug changed', async () => {
    save(['anna', 'queen', 'old-slug'])
    const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

    expect(wrapper.get('.portfolio-item > a').attributes('href')).toBe('/queen/anna')
  })

  it('drops deleted, unpublished and unknown products from the list', async () => {
    save(['anna', 'queen', 'anna'], ['boris', 'queen', 'boris'], ['zed', 'queen', 'zed'], ['x', 'gone', 'x'])
    const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

    expect(wrapper.findAll('.portfolio-item h3').map((title) => title.text())).toEqual(['ANNA'])
    expect(stored().map((item) => item.id)).toEqual(['anna'])
  })

  it('keeps the list when a collection could not be read', async () => {
    save(['anna', 'queen', 'anna'])
    api.collectionsApi.get.mockRejectedValue(Object.assign(new FetchError('500'), { status: 500 }))
    const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

    expect(wrapper.get('[role="alert"]').text()).toContain('something went wrong')
    expect(stored().map((item) => item.id)).toEqual(['anna'])
  })

  it('removes a card at once with its heart', async () => {
    save(['anna', 'queen', 'anna'], ['dora', 'king', 'dora'])
    const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })
    api.collectionsApi.get.mockClear()

    await wrapper.findAll('[data-testid="save-toggle"]')[0]!.trigger('click')
    await flushPromises()

    expect(wrapper.findAll('.portfolio-item h3').map((title) => title.text())).toEqual(['ANNA'])
    expect(stored().map((item) => item.id)).toEqual(['anna'])
    expect(api.collectionsApi.get).not.toHaveBeenCalled()
  })

  describe('intro', () => {
    it('shows under the heading when dresses are listed', async () => {
      save(['anna', 'queen', 'anna'])
      const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

      expect(wrapper.get('[data-testid="page-lead"]').text()).toBe('Dresses you saved on this device.')
    })

    it('is hidden when nothing is saved', async () => {
      const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

      expect(wrapper.find('[data-testid="page-lead"]').exists()).toBe(false)
    })

    it('is hidden when the intro is empty', async () => {
      api.savedPageApi.get.mockResolvedValue({ saved_page: { intro: '  ' } })
      save(['anna', 'queen', 'anna'])
      const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

      expect(wrapper.find('[data-testid="page-lead"]').exists()).toBe(false)
      expect(wrapper.findAll('.portfolio-item')).toHaveLength(1)
    })

    it('is hidden alone when its request fails: the list renders as usual', async () => {
      api.savedPageApi.get.mockRejectedValue(new FetchError('500'))
      save(['anna', 'queen', 'anna'])
      const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

      expect(wrapper.find('[data-testid="page-lead"]').exists()).toBe(false)
      expect(wrapper.find('[role="alert"]').exists()).toBe(false)
      expect(wrapper.findAll('.portfolio-item h3').map((title) => title.text())).toEqual(['ANNA'])
    })
  })

  describe('book a fitting', () => {
    const href = (wrapper: Awaited<ReturnType<typeof mountWithApp>>['wrapper']) =>
      wrapper.get('[data-testid="book-saved"]').attributes('href')

    it('links to Contacts with the names of the listed dresses, in card order', async () => {
      save(['anna', 'queen', 'anna'], ['dora', 'king', 'dora'])
      const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

      expect(wrapper.get('[data-testid="book-saved"]').text()).toBe('Book a fitting for these dresses')
      expect(href(wrapper)).toBe('/contacts?fitting=DORA&fitting=ANNA')
    })

    it('keeps the language prefix', async () => {
      save(['anna', 'queen', 'anna'])
      const { wrapper } = await mountWithApp(SavedView, { path: '/ro/saved' })

      expect(href(wrapper)).toBe('/ro/contacts?fitting=ANNA')
    })

    it('names only the dresses that loaded when a collection failed', async () => {
      save(['anna', 'queen', 'anna'], ['dora', 'king', 'dora'])
      api.collectionsApi.get.mockImplementation(async (slug: string) => {
        if (slug === 'king') throw Object.assign(new FetchError('500'), { status: 500 })
        return { collection: collections[slug] }
      })
      const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

      expect(href(wrapper)).toBe('/contacts?fitting=ANNA')
    })

    it('follows a card that is removed', async () => {
      save(['anna', 'queen', 'anna'], ['dora', 'king', 'dora'])
      const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

      await wrapper.findAll('[data-testid="save-toggle"]')[0]!.trigger('click')
      await flushPromises()

      expect(href(wrapper)).toBe('/contacts?fitting=ANNA')
    })

    it('is not there when nothing is saved', async () => {
      const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

      expect(wrapper.find('[data-testid="book-saved"]').exists()).toBe(false)
    })
  })

  it('invites to the collections when nothing is saved', async () => {
    const { wrapper } = await mountWithApp(SavedView, { path: '/saved' })

    expect(wrapper.get('[data-testid="saved-empty"]').text()).toContain('You have not saved anything yet')
    expect(wrapper.get('[data-testid="saved-empty"] a').attributes('href')).toBe('/collections')
    expect(api.collectionsApi.get).not.toHaveBeenCalled()
  })
})
