import { afterEach, describe, expect, it } from 'vitest'
import type { InstagramSectionTile } from '@shared/types'
import { mountWithApp } from '../test/helpers'
import InstagramSection from './InstagramSection.vue'

const PROFILE = 'https://www.instagram.com/zlata_weddingfashion/'

const tile = (n: number, overrides: Partial<InstagramSectionTile> = {}): InstagramSectionTile => ({
  id: `t${n}`,
  image_url: `https://img.example.test/${n}.jpg`,
  post_url: `https://www.instagram.com/p/post${n}/`,
  alt: `Photo ${n}`,
  ...overrides,
})

const tiles = (count: number) => Array.from({ length: count }, (_, index) => tile(index + 1))

afterEach(() => document.body.replaceChildren())

async function mountSection(props: Record<string, unknown> = {}) {
  const { wrapper } = await mountWithApp(InstagramSection, {
    props: {
      heading: 'Follow us on Instagram',
      linkLabel: 'Instagram',
      profileUrl: PROFILE,
      tiles: tiles(3),
      ...props,
    },
  })
  return wrapper
}

type Wrapper = Awaited<ReturnType<typeof mountSection>>
const exists = (wrapper: Wrapper) => wrapper.find('[data-testid="instagram-section"]').exists()
const tileElements = (wrapper: Wrapper) => wrapper.findAll('[data-testid="instagram-tile"] .instagram-tile')

describe('InstagramSection', () => {
  it('renders the handle, the heading, the profile link and the tiles in order', async () => {
    const wrapper = await mountSection()

    expect(wrapper.get('.eyebrow').text()).toBe('@zlata_weddingfashion')
    expect(wrapper.get('h2').text()).toBe('Follow us on Instagram')
    const link = wrapper.get('[data-testid="instagram-profile-link"]')
    expect(link.text()).toBe('Instagram ↗')
    expect(link.attributes('href')).toBe(PROFILE)
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener noreferrer')
    expect(wrapper.find('ul.instagram-grid').exists()).toBe(true)
    expect(wrapper.findAll('img').map((image) => image.attributes('src'))).toEqual([
      'https://img.example.test/1.jpg',
      'https://img.example.test/2.jpg',
      'https://img.example.test/3.jpg',
    ])
    expect(wrapper.get('img').attributes('loading')).toBe('lazy')
    expect(wrapper.get('section').attributes('aria-labelledby')).toBe(wrapper.get('h2').attributes('id'))
  })

  it('shows the first 6 tiles that have an image, in order', async () => {
    const wrapper = await mountSection({
      tiles: [
        tile(1),
        tile(2, { image_url: '' }),
        tile(3, { image_url: null }),
        ...[4, 5, 6, 7, 8, 9].map((n) => tile(n)),
      ],
    })

    expect(wrapper.findAll('img').map((image) => image.attributes('alt'))).toEqual([
      'Photo 1',
      'Photo 4',
      'Photo 5',
      'Photo 6',
      'Photo 7',
      'Photo 8',
    ])
  })

  it('opens the post of a tile in a new tab', async () => {
    const wrapper = await mountSection()

    const first = tileElements(wrapper)[0]!
    expect(first.element.tagName).toBe('A')
    expect(first.attributes('href')).toBe('https://www.instagram.com/p/post1/')
    expect(first.attributes('target')).toBe('_blank')
    expect(first.attributes('rel')).toBe('noopener noreferrer')
  })

  it('links a tile without a post to the profile', async () => {
    const wrapper = await mountSection({ tiles: [tile(1, { post_url: '' }), tile(2, { post_url: null })] })

    expect(tileElements(wrapper).map((element) => element.attributes('href'))).toEqual([PROFILE, PROFILE])
  })

  it('does not link a tile that has neither a post nor a profile', async () => {
    const wrapper = await mountSection({ profileUrl: undefined, tiles: [tile(1, { post_url: '' }), tile(2)] })

    const [bare, linked] = tileElements(wrapper)
    expect(bare!.element.tagName).toBe('SPAN')
    expect(bare!.attributes('href')).toBeUndefined()
    expect(bare!.find('.instagram-overlay').exists()).toBe(false)
    expect(linked!.element.tagName).toBe('A')
  })

  it('hides the eyebrow and the link without a profile URL, the photos stay', async () => {
    const wrapper = await mountSection({ profileUrl: undefined })

    expect(wrapper.find('.eyebrow').exists()).toBe(false)
    expect(wrapper.find('[data-testid="instagram-profile-link"]').exists()).toBe(false)
    expect(wrapper.get('h2').text()).toBe('Follow us on Instagram')
    expect(wrapper.findAll('img')).toHaveLength(3)
  })

  it('hides the eyebrow when the handle cannot be read from the profile URL', async () => {
    for (const profileUrl of ['https://www.instagram.com/', 'not a url', 'javascript:alert(1)']) {
      const wrapper = await mountSection({ profileUrl })
      expect(wrapper.find('.eyebrow').exists()).toBe(false)
    }
  })

  it('never links to an address that is not http(s)', async () => {
    const wrapper = await mountSection({
      profileUrl: 'javascript:alert(1)',
      tiles: [tile(1, { post_url: 'javascript:alert(2)' }), tile(2, { image_url: 'javascript:alert(3)' })],
    })

    expect(wrapper.find('[data-testid="instagram-profile-link"]').exists()).toBe(false)
    expect(wrapper.findAll('img')).toHaveLength(1)
    expect(wrapper.get('.instagram-tile').element.tagName).toBe('SPAN')
  })

  it('uses the "Instagram post n" alt text when a tile has none', async () => {
    const wrapper = await mountSection({ tiles: [tile(1, { alt: '' }), tile(2, { alt: null }), tile(3)] })

    expect(wrapper.findAll('img').map((image) => image.attributes('alt'))).toEqual([
      'Instagram post 1',
      'Instagram post 2',
      'Photo 3',
    ])
  })

  it('hides the overlay icon from screen readers', async () => {
    const wrapper = await mountSection()

    expect(wrapper.get('.instagram-overlay').attributes('aria-hidden')).toBe('true')
  })

  it('leaves out the heading and the link label when they are empty', async () => {
    const wrapper = await mountSection({ heading: '', linkLabel: null })

    expect(wrapper.find('h2').exists()).toBe(false)
    expect(wrapper.find('[data-testid="instagram-profile-link"]').exists()).toBe(false)
    expect(wrapper.get('section').attributes('aria-labelledby')).toBeUndefined()
    expect(wrapper.get('.eyebrow').text()).toBe('@zlata_weddingfashion')
  })

  it('renders nothing when the list is empty', async () => {
    expect(exists(await mountSection({ tiles: [] }))).toBe(false)
  })

  it('renders nothing when no tile has an image', async () => {
    const wrapper = await mountSection({ tiles: [tile(1, { image_url: '' }), tile(2, { image_url: null })] })

    expect(exists(wrapper)).toBe(false)
  })
})
