import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { FetchError } from '@shared/api'
import type { Collection, Product } from '@shared/types'
import { mountWithApp } from '../test/helpers'
import CollectionListView from './CollectionListView.vue'
import CollectionView from './CollectionView.vue'
import ContactsView from './ContactsView.vue'
import HomeView from './HomeView.vue'
import ProductView from './ProductView.vue'

const api = vi.hoisted(() => ({
  collectionsApi: { dresses: vi.fn(), accessories: vi.fn(), get: vi.fn() },
  productsApi: { topList: vi.fn() },
  productInfoApi: { get: vi.fn() },
  stepsSectionApi: { get: vi.fn() },
  instagramSectionApi: { get: vi.fn() },
  sizesApi: { list: vi.fn() },
  colorsApi: { list: vi.fn() },
  slidersApi: { home: vi.fn() },
  socialNetworkingsApi: { list: vi.fn() },
  contactGroupsApi: { list: vi.fn() },
  contactsApi: { send: vi.fn() },
}))
vi.mock('@shared/api/resources/public', () => api)
vi.mock('photoswipe/lightbox', () => ({
  default: class {
    init() {}
    destroy() {}
  },
}))
vi.mock('photoswipe/style.css', () => ({}))

const SITE = 'Zlata wedding fashion'

const product = (slug: string, overrides: Partial<Product> = {}): Product => ({
  id: slug,
  name: slug.toUpperCase(),
  slug,
  published: true,
  size_ids: ['s1'],
  color_ids: ['c1'],
  images: [
    { id: `${slug}-1`, url: `${slug}-1.jpg` },
    { id: `${slug}-2`, url: `${slug}-cover.jpg`, is_cover: true },
  ],
  cover_image: { id: `${slug}-2`, url: `${slug}-cover.jpg`, is_cover: true },
  ...overrides,
})

const collection = (overrides: Partial<Collection> = {}): Collection => ({
  id: 'col',
  name: 'Queen',
  slug: 'queen',
  published: true,
  products_count: 3,
  products: [product('anna'), product('boris', { published: false }), product('clara')],
  ...overrides,
})

const notFound = () => Object.assign(new FetchError('404'), { status: 404 })

beforeEach(() => {
  api.socialNetworkingsApi.list.mockResolvedValue({ social_networkings: [] })
  api.colorsApi.list.mockResolvedValue({
    colors: [
      { id: 'c1', name: 'ivory' },
      { id: 'c2', name: 'white' },
    ],
  })
  api.sizesApi.list.mockResolvedValue({ sizes: [{ id: 's1', name: '42' }] })
  api.productInfoApi.get.mockResolvedValue({ product_info: {} })
  api.stepsSectionApi.get.mockResolvedValue({ steps_section: null })
  api.instagramSectionApi.get.mockResolvedValue({ instagram_section: null })
})
afterEach(() => {
  vi.clearAllMocks()
  document.body.replaceChildren()
})

describe('document title', () => {
  it('home: says what the site sells', async () => {
    api.slidersApi.home.mockResolvedValue({})
    api.productsApi.topList.mockResolvedValue({ products: [] })
    await mountWithApp(HomeView)
    expect(document.title).toBe(`${SITE} – wedding dresses and accessories`)
  })

  it('collections / accessories / contacts: their own wording', async () => {
    api.collectionsApi.dresses.mockResolvedValue({ collections: [] })
    api.collectionsApi.accessories.mockResolvedValue({ collections: [] })
    api.contactGroupsApi.list.mockResolvedValue({ contact_groups: [] })

    await mountWithApp(CollectionListView, { path: '/collections' })
    expect(document.title).toBe('Wedding dress collections | Zlata')

    await mountWithApp(CollectionListView, { path: '/accessories' })
    expect(document.title).toBe('Bridal accessories | Zlata')

    await mountWithApp(ContactsView, { path: '/contacts' })
    expect(document.title).toBe('Contacts and fitting requests | Zlata')
  })

  it('collection and product pages say what the page is, like the server does', async () => {
    api.collectionsApi.get.mockResolvedValue({ collection: collection() })

    await mountWithApp(CollectionView, { path: '/queen' })
    expect(document.title).toBe('Queen wedding dress collection | Zlata')

    await mountWithApp(ProductView, { path: '/queen/anna' })
    expect(document.title).toBe('ANNA wedding dress – Queen collection | Zlata')
  })

  it('accessories have their own wording', async () => {
    api.collectionsApi.get.mockResolvedValue({
      collection: collection({ name: 'Pearls', has_accessories: true, products: [product('tiara')] }),
    })

    await mountWithApp(CollectionView, { path: '/pearls' })
    expect(document.title).toBe('Pearls – bridal accessories | Zlata')

    await mountWithApp(ProductView, { path: '/pearls/tiara' })
    expect(document.title).toBe('TIARA – bridal accessory | Zlata')
  })

  it('uses the title typed in the admin, as plain text', async () => {
    api.collectionsApi.get.mockResolvedValue({
      collection: collection({
        seo_title: 'Queen  <b>gowns</b>',
        products: [product('anna', { seo_title: 'Buy Anna' })],
      }),
    })

    await mountWithApp(CollectionView, { path: '/queen' })
    expect(document.title).toBe('Queen gowns')

    await mountWithApp(ProductView, { path: '/queen/anna' })
    expect(document.title).toBe('Buy Anna')
  })

  it('keeps the title of the server while the data loads', async () => {
    document.title = 'From the server'
    api.collectionsApi.get.mockReturnValue(new Promise(() => {}))

    await mountWithApp(ProductView, { path: '/queen/anna' })
    expect(document.title).toBe('From the server')
  })

  it('not found: "<not found> | <site>"', async () => {
    api.collectionsApi.get.mockRejectedValue(notFound())

    await mountWithApp(CollectionView, { path: '/nope' })
    expect(document.title).toBe(`Page not found | ${SITE}`)
  })
})

describe('home page', () => {
  it('has a heart on the top dresses, with the collection they belong to', async () => {
    localStorage.clear()
    api.slidersApi.home.mockResolvedValue({})
    api.productsApi.topList.mockResolvedValue({
      products: [
        product('anna', { collection_slug: 'queen' }),
        product('dora', { collection_slug: 'king' }),
        product('lost'),
      ],
    })
    const { wrapper } = await mountWithApp(HomeView)
    const hearts = wrapper.findAll('[data-testid="save-toggle"]')

    // a product without a collection cannot be linked to later, so it has no heart
    expect(hearts).toHaveLength(2)

    await hearts[1]!.trigger('click')
    expect(JSON.parse(localStorage.getItem('zlata.wishlist')!)).toEqual([
      { id: 'dora', collection: 'king', slug: 'dora' },
    ])
    expect(wrapper.get('.wishlist-link .wishlist-count').text()).toBe('1')
    localStorage.clear()
  })
})

describe('home page: steps section', () => {
  beforeEach(() => {
    api.slidersApi.home.mockResolvedValue({})
    api.productsApi.topList.mockResolvedValue({ products: [] })
  })

  it('comes after the top dresses', async () => {
    api.stepsSectionApi.get.mockResolvedValue({
      steps_section: { published: true, heading: 'Heading', steps: [{ id: 'a', title: 'Choose' }] },
    })
    const { wrapper } = await mountWithApp(HomeView)

    const sections = wrapper.findAll('section').map((section) => section.classes()[0])
    expect(sections.indexOf('top-products')).toBeGreaterThanOrEqual(0)
    expect(sections.indexOf('steps-section')).toBe(sections.indexOf('top-products') + 1)
  })

  it('passes the eyebrow, the heading and the steps to the component', async () => {
    api.stepsSectionApi.get.mockResolvedValue({
      steps_section: {
        published: true,
        eyebrow: 'How it works',
        heading: 'Heading',
        steps: [
          { id: 'a', title: 'Choose' },
          { id: 'b', title: 'Book' },
        ],
      },
    })
    const { wrapper } = await mountWithApp(HomeView)

    expect(wrapper.get('[data-testid="steps-section"] .eyebrow').text()).toBe('How it works')
    expect(wrapper.get('[data-testid="steps-section"] h2').text()).toBe('Heading')
    expect(wrapper.findAll('.steps-title').map((title) => title.text())).toEqual(['Choose', 'Book'])
  })

  it('is hidden when the API returns null (unpublished or missing)', async () => {
    const { wrapper } = await mountWithApp(HomeView)

    expect(wrapper.find('[data-testid="steps-section"]').exists()).toBe(false)
    expect(wrapper.find('.top-products').exists()).toBe(true)
  })

  it('is hidden when the request fails, and the rest of the page is still there', async () => {
    api.stepsSectionApi.get.mockRejectedValue(new Error('boom'))
    const { wrapper } = await mountWithApp(HomeView)

    expect(wrapper.find('[data-testid="steps-section"]').exists()).toBe(false)
    expect(wrapper.find('.top-products').exists()).toBe(true)
  })
})

describe('home page: Instagram section', () => {
  const section = {
    published: true,
    heading: 'Follow us on Instagram',
    link_label: 'Instagram',
    tiles: [
      { id: 'a', image_url: 'https://img.example.test/a.jpg', post_url: 'https://www.instagram.com/p/a/', alt: 'A' },
      { id: 'b', image_url: 'https://img.example.test/b.jpg', alt: 'B' },
    ],
  }
  const instagram = { name: 'Instagram', url: 'https://www.instagram.com/zlata/', css_class: 'ti-instagram' }

  beforeEach(() => {
    api.slidersApi.home.mockResolvedValue({})
    api.productsApi.topList.mockResolvedValue({ products: [] })
  })

  it('comes after the steps section, as the last block', async () => {
    api.stepsSectionApi.get.mockResolvedValue({
      steps_section: { published: true, heading: 'Heading', steps: [{ id: 'a', title: 'Choose' }] },
    })
    api.instagramSectionApi.get.mockResolvedValue({ instagram_section: section })
    const { wrapper } = await mountWithApp(HomeView)

    const sections = wrapper.findAll('section').map((element) => element.classes()[0])
    expect(sections.indexOf('instagram-section')).toBe(sections.indexOf('steps-section') + 1)
    expect(sections.at(-1)).toBe('instagram-section')
  })

  it('takes the handle and the link from the Instagram social network', async () => {
    api.instagramSectionApi.get.mockResolvedValue({ instagram_section: section })
    api.socialNetworkingsApi.list.mockResolvedValue({
      social_networkings: [{ name: 'Telegram', url: 'https://t.me/zlata', css_class: 'ti-telegram' }, instagram],
    })
    const { wrapper } = await mountWithApp(HomeView)

    const root = wrapper.get('[data-testid="instagram-section"]')
    expect(root.get('.eyebrow').text()).toBe('@zlata')
    expect(root.get('h2').text()).toBe('Follow us on Instagram')
    expect(root.get('[data-testid="instagram-profile-link"]').attributes('href')).toBe(instagram.url)
    const links = root.findAll('.instagram-tile').map((tile) => tile.attributes('href'))
    expect(links).toEqual(['https://www.instagram.com/p/a/', instagram.url])
  })

  it('shows just the photos when there is no Instagram social network', async () => {
    api.instagramSectionApi.get.mockResolvedValue({ instagram_section: section })
    const { wrapper } = await mountWithApp(HomeView)

    const root = wrapper.get('[data-testid="instagram-section"]')
    expect(root.find('.eyebrow').exists()).toBe(false)
    expect(root.find('[data-testid="instagram-profile-link"]').exists()).toBe(false)
    expect(root.findAll('img')).toHaveLength(2)
    expect(root.findAll('a.instagram-tile').map((tile) => tile.attributes('href'))).toEqual([
      'https://www.instagram.com/p/a/',
    ])
  })

  it('is hidden when the API returns null (unpublished or missing)', async () => {
    api.socialNetworkingsApi.list.mockResolvedValue({ social_networkings: [instagram] })
    const { wrapper } = await mountWithApp(HomeView)

    expect(wrapper.find('[data-testid="instagram-section"]').exists()).toBe(false)
    expect(wrapper.find('.top-products').exists()).toBe(true)
  })

  it('is hidden when the request fails, and the rest of the page is still there', async () => {
    api.instagramSectionApi.get.mockRejectedValue(new Error('boom'))
    const { wrapper } = await mountWithApp(HomeView)

    expect(wrapper.find('[data-testid="instagram-section"]').exists()).toBe(false)
    expect(wrapper.find('.top-products').exists()).toBe(true)
  })

  it('still shows the photos when the social networks fail to load', async () => {
    api.instagramSectionApi.get.mockResolvedValue({ instagram_section: section })
    api.socialNetworkingsApi.list.mockRejectedValue(new Error('boom'))
    const { wrapper } = await mountWithApp(HomeView)

    expect(wrapper.findAll('[data-testid="instagram-section"] img')).toHaveLength(2)
    expect(wrapper.find('[data-testid="instagram-section"] .eyebrow').exists()).toBe(false)
  })

  it('shows nothing when no tile has an image', async () => {
    api.instagramSectionApi.get.mockResolvedValue({ instagram_section: { ...section, tiles: [{ id: 'a' }] } })
    const { wrapper } = await mountWithApp(HomeView)

    expect(wrapper.find('[data-testid="instagram-section"]').exists()).toBe(false)
  })
})

describe('collection list', () => {
  it('lists the collections with links', async () => {
    api.collectionsApi.dresses.mockResolvedValue({
      collections: [
        { ...collection(), image: { id: 'i', url: 'queen.jpg' } },
        { ...collection({ id: 'x', name: 'Love', slug: 'love' }) },
      ],
    })
    const { wrapper } = await mountWithApp(CollectionListView, { path: '/ua/collections' })

    const links = wrapper.findAll('.portfolio-item a')
    expect(links.map((link) => link.attributes('href'))).toEqual(['/ua/queen', '/ua/love'])
    expect(wrapper.findAll('.portfolio-item h3').map((title) => title.text())).toEqual(['Queen', 'Love'])
  })

  it('has no hearts: its cards are collections, not products', async () => {
    api.collectionsApi.dresses.mockResolvedValue({ collections: [collection(), collection({ id: 'x', slug: 'love' })] })
    const { wrapper } = await mountWithApp(CollectionListView, { path: '/collections' })

    expect(wrapper.findAll('.portfolio-item')).toHaveLength(2)
    expect(wrapper.find('[data-testid="save-toggle"]').exists()).toBe(false)
  })

  it('goes straight to the collection when there is only one', async () => {
    api.collectionsApi.dresses.mockResolvedValue({ collections: [collection()] })
    const { router } = await mountWithApp(CollectionListView, { path: '/collections' })
    await flushPromises()

    expect(router.currentRoute.value.path).toBe('/queen')
  })

  it('says so when there are none', async () => {
    api.collectionsApi.dresses.mockResolvedValue({ collections: [] })
    const { wrapper } = await mountWithApp(CollectionListView, { path: '/collections' })

    expect(wrapper.text()).toContain('No records found')
  })
})

describe('collection page', () => {
  it('shows only published products and a breadcrumb', async () => {
    api.collectionsApi.get.mockResolvedValue({ collection: collection() })
    const { wrapper } = await mountWithApp(CollectionView, { path: '/queen' })

    expect(wrapper.findAll('.portfolio-item h3').map((title) => title.text())).toEqual(['ANNA', 'CLARA'])
    expect(wrapper.findAll('.breadcrumb li').map((item) => item.text())).toEqual(['Home', 'All Collections', 'Queen'])
  })

  it('shows the intro of the collection under the heading, and none without one', async () => {
    api.collectionsApi.get.mockResolvedValue({ collection: collection({ description: 'Gowns for queens.' }) })
    const withIntro = await mountWithApp(CollectionView, { path: '/queen' })
    expect(withIntro.wrapper.get('[data-testid="page-lead"]').text()).toBe('Gowns for queens.')

    api.collectionsApi.get.mockResolvedValue({ collection: collection({ description: '' }) })
    const without = await mountWithApp(CollectionView, { path: '/queen' })
    expect(without.wrapper.find('[data-testid="page-lead"]').exists()).toBe(false)
  })

  it('has a heart on every product card that saves and un-saves it', async () => {
    localStorage.clear()
    api.collectionsApi.get.mockResolvedValue({ collection: collection() })
    const { wrapper } = await mountWithApp(CollectionView, { path: '/queen' })
    const hearts = wrapper.findAll('[data-testid="save-toggle"]')

    expect(hearts).toHaveLength(2)
    expect(hearts.map((heart) => heart.attributes('aria-pressed'))).toEqual(['false', 'false'])

    await hearts[1]!.trigger('click')
    expect(JSON.parse(localStorage.getItem('zlata.wishlist')!)).toEqual([
      { id: 'clara', collection: 'queen', slug: 'clara' },
    ])
    expect(hearts[1]!.attributes('aria-pressed')).toBe('true')
    expect(hearts[1]!.get('svg').classes()).toContain('heart-saved')
    expect(hearts[0]!.attributes('aria-pressed')).toBe('false')

    await hearts[1]!.trigger('click')
    expect(JSON.parse(localStorage.getItem('zlata.wishlist')!)).toEqual([])
    expect(hearts[1]!.attributes('aria-pressed')).toBe('false')
    localStorage.clear()
  })

  it('shows the "from" price under the name of priced products only', async () => {
    api.collectionsApi.get.mockResolvedValue({
      collection: collection({
        products: [product('anna', { price: 1200, currency: 'EUR' }), product('clara')],
      }),
    })
    const { wrapper } = await mountWithApp(CollectionView, { path: '/queen' })

    const captions = wrapper.findAll('.portfolio-item figcaption')
    expect(captions[0]?.get('.price').text().replace(/\s/g, ' ')).toBe('from €1,200')
    expect(captions[1]?.find('.price').exists()).toBe(false)
  })

  it('translates the "from" label and formats the price for the language', async () => {
    api.collectionsApi.get.mockResolvedValue({
      collection: collection({ products: [product('anna', { price: 1200, currency: 'UAH' })] }),
    })
    const { wrapper } = await mountWithApp(CollectionView, { path: '/ua/queen', locale: 'ua' })

    expect(wrapper.get('.portfolio-item .price').text().replace(/\s/g, ' ')).toBe('від 1 200 ₴')
  })

  it('files accessory collections under All Accessories', async () => {
    api.collectionsApi.get.mockResolvedValue({ collection: collection({ has_accessories: true }) })
    const { wrapper } = await mountWithApp(CollectionView, { path: '/queen' })

    expect(wrapper.findAll('.breadcrumb a')[1]?.attributes('href')).toBe('/accessories')
  })

  it('shows the not-found state for an unknown or unpublished collection', async () => {
    api.collectionsApi.get.mockRejectedValue(notFound())
    const unknown = await mountWithApp(CollectionView, { path: '/nope' })
    expect(unknown.wrapper.text()).toContain('The page you are looking for does not exist.')

    api.collectionsApi.get.mockResolvedValue({ collection: collection({ published: false }) })
    const hidden = await mountWithApp(CollectionView, { path: '/queen' })
    expect(hidden.wrapper.text()).toContain('The page you are looking for does not exist.')
  })
})

describe('product page', () => {
  beforeEach(() => {
    api.collectionsApi.get.mockResolvedValue({ collection: collection() })
  })

  it('shows the product with colours, sizes, the cover picture first and position among published products', async () => {
    const { wrapper } = await mountWithApp(ProductView, { path: '/queen/anna' })

    expect(wrapper.get('.info h1').text()).toBe('ANNA')
    expect(wrapper.get('.info .eyebrow').text()).toBe('Queen')
    expect(wrapper.findAll('.extra-field').map((field) => field.text().replace(/\s+/g, ' '))).toEqual([
      'Colorsivory',
      'Sizes42',
    ])
    expect(wrapper.findAll('.extra-field .chip').map((chip) => chip.text())).toEqual(['ivory', '42'])
    expect(wrapper.findAll('.gallery a').map((link) => link.attributes('href'))).toEqual([
      'anna-cover.jpg',
      'anna-1.jpg',
    ])
    expect(wrapper.get('.navigation .position').text()).toBe('1 / 2')
    expect(wrapper.findAll('.breadcrumb li').map((item) => item.text())).toEqual([
      'Home',
      'All Collections',
      'Queen',
      'ANNA',
    ])
  })

  it('shows the "from" price under the name, only when the product has one', async () => {
    api.collectionsApi.get.mockResolvedValue({
      collection: collection({ products: [product('anna', { price: 1200, currency: 'USD' }), product('clara')] }),
    })
    const priced = await mountWithApp(ProductView, { path: '/queen/anna' })
    expect(priced.wrapper.get('[data-testid=product-price]').text().replace(/\s/g, ' ')).toMatch(/^from .*1,200/)

    const plain = await mountWithApp(ProductView, { path: '/queen/clara' })
    expect(plain.wrapper.find('[data-testid=product-price]').exists()).toBe(false)
    expect(plain.wrapper.get('.price-request').text()).toBe('Price upon inquiry')
  })

  it('has an inquiry action that carries the product name to the contact page', async () => {
    const { wrapper } = await mountWithApp(ProductView, { path: '/ua/queen/anna' })

    const inquire = wrapper.get('.inquire')
    expect(inquire.text()).toBe('Inquire about “ANNA”')
    expect(inquire.attributes('href')).toBe('/ua/contacts?product=ANNA')
  })

  it('has Save and Share, and saving remembers this product and its collection', async () => {
    localStorage.clear()
    const { wrapper } = await mountWithApp(ProductView, { path: '/queen/anna' })

    expect(wrapper.get('[data-testid="share"]').text()).toBe('Share')
    await wrapper.get('[data-testid="save"]').trigger('click')

    expect(JSON.parse(localStorage.getItem('zlata.wishlist')!)).toEqual([
      { id: 'anna', collection: 'queen', slug: 'anna' },
    ])
    expect(wrapper.get('.wishlist-link .wishlist-count').text()).toBe('1')
    localStorage.clear()
  })

  it('shows the compact breadcrumb header instead of a heading band', async () => {
    const { wrapper } = await mountWithApp(ProductView, { path: '/queen/anna' })

    expect(wrapper.get('.page-band').classes()).toContain('compact')
    expect(wrapper.findAll('h1')).toHaveLength(1)
    expect(wrapper.get('.page-band .navigation .position').text()).toBe('1 / 2')
  })

  it('offers asking on Instagram and Telegram when they are set up', async () => {
    api.socialNetworkingsApi.list.mockResolvedValue({
      social_networkings: [
        {
          id: '1',
          name: 'Instagram',
          url: 'https://instagram.com/zlata',
          css_class: 'ti-instagram',
          published: true,
          slug: 'i',
        },
        {
          id: '2',
          name: 'Facebook',
          url: 'https://facebook.com/zlata',
          css_class: 'ti-facebook',
          published: true,
          slug: 'f',
        },
        { id: '3', name: 'Telegram', url: 'https://t.me/zlata', css_class: 'ti-telegram', published: true, slug: 't' },
      ],
    })
    const { wrapper } = await mountWithApp(ProductView, { path: '/queen/anna' })

    const links = wrapper.findAll('.ask-buttons a')
    expect(links.map((link) => link.text())).toEqual(['Ask on Instagram', 'Ask on Telegram'])
    expect(links.map((link) => link.attributes('href'))).toEqual(['https://instagram.com/zlata', 'https://t.me/zlata'])
  })

  it('has no ask buttons without those networks', async () => {
    const { wrapper } = await mountWithApp(ProductView, { path: '/queen/anna' })

    expect(wrapper.find('.ask-buttons').exists()).toBe(false)
  })

  it('links to the previous and next published product', async () => {
    const { wrapper } = await mountWithApp(ProductView, { path: '/ua/queen/clara' })

    expect(wrapper.get('.navigation .position').text()).toBe('2 / 2')
    expect(wrapper.get('.navigation a.arrow-left').attributes('href')).toBe('/ua/queen/anna')
    expect(wrapper.get('.navigation a.arrow-left .neighbour').text()).toBe('ANNA')
    expect(wrapper.find('.navigation a.arrow-right').exists()).toBe(false)
  })

  it('shows the not-found state for an unknown or unpublished product', async () => {
    const unknown = await mountWithApp(ProductView, { path: '/queen/nobody' })
    expect(unknown.wrapper.text()).toContain('The page you are looking for does not exist.')

    const hidden = await mountWithApp(ProductView, { path: '/queen/boris' })
    expect(hidden.wrapper.text()).toContain('The page you are looking for does not exist.')
    expect(document.title).toBe(`Page not found | ${SITE}`)
  })
})

describe('contacts page', () => {
  const group = (cssClass: string, name: string, value: string) => ({
    id: cssClass,
    name,
    css_class: cssClass,
    published: true,
    slug: cssClass,
    contacts_count: 1,
    contacts: [{ id: `${cssClass}-c`, name: value, published: true, slug: cssClass }],
  })

  it('shows the form next to contact cards whose email, phone and messenger entries are links', async () => {
    api.contactGroupsApi.list.mockResolvedValue({
      contact_groups: [
        group('ti-email', 'Email', 'zlata@example.com'),
        group('ti-mobile', 'Phone', '+380 50 123 45 67'),
        group('ti-viber', 'Viber', '+380501234567'),
        group('ti-whatsapp', 'WhatsApp', '+380501234567'),
        group('ti-telegram', 'Telegram', 'n/a'),
      ],
    })
    const { wrapper } = await mountWithApp(ContactsView, { path: '/contacts' })

    expect(wrapper.find('form.contact-form').exists()).toBe(true)
    expect(wrapper.findAll('.contact-card-title').map((title) => title.text())).toEqual([
      'Email',
      'Phone',
      'Viber',
      'WhatsApp',
      'Telegram',
    ])
    expect(wrapper.findAll('a.contact-card-row').map((link) => link.attributes('href'))).toEqual([
      'mailto:zlata@example.com',
      'tel:+380501234567',
      'viber://chat?number=%2B380501234567',
      'https://wa.me/380501234567',
    ])
    expect(wrapper.findAll('.contact-card-action').map((action) => action.text())).toEqual([
      'Send email ↗',
      'Call ↗',
      'Chat ↗',
      'Chat ↗',
    ])
    // a value without a sensible link stays plain text
    expect(wrapper.findAll('p.contact-card-row').map((row) => row.text())).toEqual(['n/a'])
  })

  it('has the intro under a showroom eyebrow', async () => {
    api.contactGroupsApi.list.mockResolvedValue({ contact_groups: [] })
    const { wrapper } = await mountWithApp(ContactsView, { path: '/contacts' })

    expect(wrapper.get('.contacts-info .eyebrow').text()).toBe('Bridal showroom & wholesale')
    expect(wrapper.get('.contacts-intro').text()).toContain('24 hours')
  })

  it('prefills the message when the page is opened for a product', async () => {
    api.contactGroupsApi.list.mockResolvedValue({ contact_groups: [] })
    const { wrapper } = await mountWithApp(ContactsView, { path: '/contacts?product=Diana' })

    expect((wrapper.get('#message').element as HTMLTextAreaElement).value).toContain('"Diana"')
  })
})

describe('product info sections', () => {
  const sections = (wrapper: { findAll: (selector: string) => { text: () => string }[] }) =>
    wrapper.findAll('.info-section .info-text').map((text) => text.text())

  it('shows the own details text of a product and the site-wide delivery text, both collapsed', async () => {
    api.productInfoApi.get.mockResolvedValue({
      product_info: { details_text: 'Default fabric', delivery_text: 'Default delivery' },
    })
    api.collectionsApi.get.mockResolvedValue({
      collection: collection({ products: [product('anna', { details_text: 'Lace from Calais' })] }),
    })
    const { wrapper } = await mountWithApp(ProductView, { path: '/queen/anna' })

    expect(sections(wrapper)).toEqual(['Lace from Calais', 'Default delivery'])
    expect(wrapper.findAll('details').every((details) => !(details.element as HTMLDetailsElement).open)).toBe(true)
  })

  it('shows the default details text for a product without its own', async () => {
    api.productInfoApi.get.mockResolvedValue({ product_info: { details_text: 'Default fabric' } })
    api.collectionsApi.get.mockResolvedValue({ collection: collection() })
    const { wrapper } = await mountWithApp(ProductView, { path: '/queen/anna' })

    expect(sections(wrapper)).toEqual(['Default fabric'])
  })

  it('still shows the page, with the own details text only, when the site-wide texts fail to load', async () => {
    api.productInfoApi.get.mockRejectedValue(new Error('boom'))
    api.collectionsApi.get.mockResolvedValue({
      collection: collection({ products: [product('anna', { details_text: 'Own details' })] }),
    })
    const { wrapper } = await mountWithApp(ProductView, { path: '/queen/anna' })

    expect(wrapper.find('h1').text()).toBe('ANNA')
    // no delivery text without the site-wide texts
    expect(sections(wrapper)).toEqual(['Own details'])
  })

  it('has no sections when there are no texts at all', async () => {
    api.collectionsApi.get.mockResolvedValue({ collection: collection() })
    const { wrapper } = await mountWithApp(ProductView, { path: '/queen/anna' })

    expect(wrapper.find('.info-sections').exists()).toBe(false)
  })
})

describe('menu highlight', () => {
  it('a dress collection page highlights Collections, an accessory one Accessories', async () => {
    api.collectionsApi.get.mockResolvedValue({ collection: collection() })
    const dress = await mountWithApp(CollectionView, { path: '/queen' })
    expect(dress.wrapper.findAll('.main-menu li.active a').map((link) => link.text())).toEqual(['Collections'])

    api.collectionsApi.get.mockResolvedValue({ collection: collection({ has_accessories: true }) })
    const accessories = await mountWithApp(CollectionView, { path: '/queen' })
    expect(accessories.wrapper.findAll('.main-menu li.active a').map((link) => link.text())).toEqual(['Accessories'])
  })

  it('a product page highlights the section of its collection', async () => {
    api.collectionsApi.get.mockResolvedValue({ collection: collection({ has_accessories: true }) })
    const { wrapper } = await mountWithApp(ProductView, { path: '/queen/anna' })

    expect(wrapper.findAll('.main-menu li.active a').map((link) => link.text())).toEqual(['Accessories'])
  })
})

describe('contacts opened from the server', () => {
  const serverPage = () => {
    document.body.innerHTML =
      '<div id="server-content"><ul class="contact-cards"><li class="contact-card">Sales, from Rails</li></ul></div>'
  }

  it('keeps the contact details of the server next to the form when the list fails to load', async () => {
    serverPage()
    api.contactGroupsApi.list.mockRejectedValue(new Error('offline'))

    const { wrapper } = await mountWithApp(ContactsView, { path: '/contacts' })

    expect(wrapper.get('.contacts-info .contact-card').text()).toBe('Sales, from Rails')
    expect(wrapper.find('form').exists()).toBe(true)
  })

  it('shows the list of the app once it has loaded', async () => {
    serverPage()
    api.contactGroupsApi.list.mockResolvedValue({ contact_groups: [{ id: 'g', name: 'Press', contacts: [] }] })

    const { wrapper } = await mountWithApp(ContactsView, { path: '/contacts' })

    expect(wrapper.findAll('.contacts-info .contact-card').map((card) => card.text())).toEqual(['Press'])
  })
})
