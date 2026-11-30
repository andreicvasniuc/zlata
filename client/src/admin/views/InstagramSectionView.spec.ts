import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VueWrapper } from '@vue/test-utils'
import { currentLocale } from '@shared/api'
import { instagramSectionApi } from '@shared/api/resources/instagramSection'
import InstagramSectionView from './InstagramSectionView.vue'
import { allByTestId, byTestId, flush, mountWithPlugins, setValue } from '../test/helpers'

vi.mock('@shared/api/resources/instagramSection', () => ({ instagramSectionApi: { get: vi.fn(), update: vi.fn() } }))

// the confirmation dialog itself is PrimeVue's: the test only sees the question and answers it
const asked = vi.hoisted(() => ({ key: '', accept: () => {} }))
vi.mock('../composables/useConfirm', () => ({
  useConfirm: () => (messageKey: string, accept: () => void) => {
    asked.key = messageKey
    asked.accept = accept
  },
}))

// views stay subscribed to the shared locale, so each one is unmounted after its test
const mounted: VueWrapper[] = []
const mountView = async () => {
  const { wrapper } = mountWithPlugins(InstagramSectionView)
  mounted.push(wrapper)
  await flush()
}

const section = () => ({
  published: true,
  heading: 'Follow us',
  link_label: 'Instagram',
  tiles: [
    { id: 'a', image_url: 'https://img.example.test/a.jpg', post_url: 'https://www.instagram.com/p/a/', alt: 'First' },
    { id: 'b', image_url: 'https://img.example.test/b.jpg', post_url: '', alt: 'Second' },
  ],
})

const field = (id: string) => document.getElementById(id) as HTMLInputElement
const values = (testId: string) => allByTestId(testId).map((input) => (input as HTMLInputElement).value)
const click = async (element: HTMLElement | undefined) => {
  element?.click()
  await flush()
}
const save = async () => {
  byTestId('instagram-section-form')!.dispatchEvent(new Event('submit', { cancelable: true }))
  await flush()
}
const saveButton = () => byTestId('instagram-section-save') as HTMLButtonElement

beforeEach(() => {
  vi.clearAllMocks()
  currentLocale.value = 'en'
  vi.mocked(instagramSectionApi.get).mockResolvedValue(section())
  vi.mocked(instagramSectionApi.update).mockImplementation(async (input) => ({
    ...input,
    tiles: input.tiles.map((tile, index) => ({ ...tile, id: tile.id ?? `new-${index}` })),
  }))
})
afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
})

describe('InstagramSectionView', () => {
  it('loads the section: the hints, the fields and one card per tile', async () => {
    await mountView()

    expect(document.body.textContent).toContain('Instagram section')
    const hint = byTestId('instagram-section-hint')?.textContent
    expect(hint).toContain('Only the first 6 tiles with an image are shown')
    expect(hint).toContain('not links copied from Instagram')
    expect(hint).toContain('apply to all languages')
    expect(field('ig-published').checked).toBe(true)
    expect(field('ig-heading').value).toBe('Follow us')
    expect(field('ig-link-label').value).toBe('Instagram')
    expect(values('tile-image-url')).toEqual(['https://img.example.test/a.jpg', 'https://img.example.test/b.jpg'])
    expect(values('tile-post-url')).toEqual(['https://www.instagram.com/p/a/', ''])
    expect(values('tile-alt')).toEqual(['First', 'Second'])
  })

  it('shows a thumbnail of the image of each tile', async () => {
    await mountView()

    expect(allByTestId('tile-preview').map((image) => image.getAttribute('src'))).toEqual([
      'https://img.example.test/a.jpg',
      'https://img.example.test/b.jpg',
    ])
  })

  it('saves the edited fields and tiles in one request', async () => {
    await mountView()

    setValue(field('ig-heading'), 'New heading')
    setValue(field('ig-link-label'), 'IG')
    setValue(allByTestId('tile-alt')[1]!, 'Changed')
    setValue(allByTestId('tile-post-url')[1]!, ' https://www.instagram.com/p/b/ ')
    await flush()
    await save()

    expect(instagramSectionApi.update).toHaveBeenCalledTimes(1)
    expect(instagramSectionApi.update).toHaveBeenCalledWith({
      published: true,
      heading: 'New heading',
      link_label: 'IG',
      tiles: [
        {
          id: 'a',
          image_url: 'https://img.example.test/a.jpg',
          post_url: 'https://www.instagram.com/p/a/',
          alt: 'First',
        },
        {
          id: 'b',
          image_url: 'https://img.example.test/b.jpg',
          post_url: 'https://www.instagram.com/p/b/',
          alt: 'Changed',
        },
      ],
    })
  })

  it('saves the published flag', async () => {
    await mountView()

    await click(field('ig-published'))
    await save()

    expect(vi.mocked(instagramSectionApi.update).mock.calls[0]![0].published).toBe(false)
  })

  it('adds a tile without an id and gives it one after saving', async () => {
    await mountView()

    await click(byTestId('add-tile')!)
    expect(values('tile-image-url')).toHaveLength(3)
    setValue(allByTestId('tile-image-url')[2]!, 'https://img.example.test/c.jpg')
    setValue(allByTestId('tile-alt')[2]!, 'Third')
    await flush()
    await save()

    const tiles = vi.mocked(instagramSectionApi.update).mock.calls[0]![0].tiles
    expect(tiles[2]).toEqual({ id: undefined, image_url: 'https://img.example.test/c.jpg', post_url: '', alt: 'Third' })
    expect(values('tile-alt')).toEqual(['First', 'Second', 'Third'])
  })

  it('moves a tile up and down, and the end ones cannot move out', async () => {
    await mountView()

    expect((allByTestId('tile-up')[0] as HTMLButtonElement).disabled).toBe(true)
    expect((allByTestId('tile-down')[1] as HTMLButtonElement).disabled).toBe(true)

    await click(allByTestId('tile-down')[0])
    expect(values('tile-alt')).toEqual(['Second', 'First'])

    await click(allByTestId('tile-up')[1])
    expect(values('tile-alt')).toEqual(['First', 'Second'])

    await click(allByTestId('tile-up')[1])
    await save()
    expect(vi.mocked(instagramSectionApi.update).mock.calls[0]![0].tiles.map((tile) => tile.id)).toEqual(['b', 'a'])
  })

  it('removes a tile after a confirmation', async () => {
    await mountView()

    await click(allByTestId('tile-remove')[0])
    expect(asked.key).toBe('DELETE_TILE_MESSAGE')
    // nothing is removed before the answer
    expect(values('tile-alt')).toEqual(['First', 'Second'])

    asked.accept()
    await flush()
    expect(values('tile-alt')).toEqual(['Second'])

    await save()
    expect(vi.mocked(instagramSectionApi.update).mock.calls[0]![0].tiles).toEqual([
      { id: 'b', image_url: 'https://img.example.test/b.jpg', post_url: '', alt: 'Second' },
    ])
  })

  it.each([
    ['image', 'tile-image-url', 'javascript:alert(1)'],
    ['image', 'tile-image-url', 'ftp://img.example.test/a.jpg'],
    ['image', 'tile-image-url', 'not a url'],
    ['post', 'tile-post-url', 'javascript:alert(1)'],
    ['post', 'tile-post-url', '//www.instagram.com/p/a/'],
  ])('does not save an invalid %s URL (%s)', async (_kind, testId, value) => {
    await mountView()
    expect(saveButton().disabled).toBe(false)

    setValue(allByTestId(testId)[0]!, value)
    await flush()

    expect(allByTestId('tile-url-error')).toHaveLength(1)
    expect(saveButton().disabled).toBe(true)
    await save()
    expect(instagramSectionApi.update).not.toHaveBeenCalled()

    setValue(allByTestId(testId)[0]!, testId === 'tile-post-url' ? '' : 'https://img.example.test/ok.jpg')
    await flush()
    expect(allByTestId('tile-url-error')).toHaveLength(0)
    expect(saveButton().disabled).toBe(false)
  })

  it('does not preview an image whose URL is invalid', async () => {
    await mountView()

    setValue(allByTestId('tile-image-url')[0]!, 'javascript:alert(1)')
    await flush()

    expect(allByTestId('tile-preview')).toHaveLength(1)
  })

  it('accepts empty URLs: a tile can be added before its image is known', async () => {
    await mountView()

    await click(byTestId('add-tile')!)

    expect(saveButton().disabled).toBe(false)
    await save()
    expect(instagramSectionApi.update).toHaveBeenCalledTimes(1)
  })

  it('loads the texts of another language when it is chosen', async () => {
    await mountView()
    vi.mocked(instagramSectionApi.get).mockResolvedValue({
      published: true,
      heading: 'Стежте за нами',
      link_label: 'Інстаграм',
      tiles: [
        {
          id: 'a',
          image_url: 'https://img.example.test/a.jpg',
          post_url: 'https://www.instagram.com/p/a/',
          alt: 'Перше',
        },
        { id: 'b', image_url: 'https://img.example.test/b.jpg', post_url: '', alt: 'Друге' },
      ],
    })

    currentLocale.value = 'ua'
    await flush()

    expect(instagramSectionApi.get).toHaveBeenCalledTimes(2)
    expect(field('ig-heading').value).toBe('Стежте за нами')
    expect(values('tile-alt')).toEqual(['Перше', 'Друге'])
  })

  it('shows an empty form when the section does not exist yet', async () => {
    vi.mocked(instagramSectionApi.get).mockResolvedValue({
      published: null,
      heading: null,
      link_label: null,
      tiles: [],
    })
    await mountView()

    expect(field('ig-published').checked).toBe(false)
    expect(field('ig-heading').value).toBe('')
    expect(allByTestId('tile-card')).toHaveLength(0)
  })

  it('keeps the form when the section fails to load', async () => {
    vi.mocked(instagramSectionApi.get).mockRejectedValue(new Error('boom'))
    await mountView()

    expect(field('ig-heading').value).toBe('')
    expect(allByTestId('tile-card')).toHaveLength(0)
  })
})
