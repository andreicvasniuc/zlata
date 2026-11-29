import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useWishlist, WISHLIST_KEY } from './wishlist'

const anna = { id: 'a', collection: 'queen', slug: 'anna' }
const clara = { id: 'c', collection: 'queen', slug: 'clara' }

const stored = () => JSON.parse(localStorage.getItem(WISHLIST_KEY) ?? 'null')

beforeEach(() => {
  localStorage.clear()
  setActivePinia(createPinia())
})

describe('wishlist store', () => {
  it('starts empty', () => {
    const wishlist = useWishlist()
    expect(wishlist.count).toBe(0)
    expect(wishlist.has('a')).toBe(false)
  })

  it('toggle adds, then removes, and says which of the two happened', () => {
    const wishlist = useWishlist()

    expect(wishlist.toggle(anna)).toBe(true)
    expect(wishlist.has('a')).toBe(true)
    expect(wishlist.count).toBe(1)

    expect(wishlist.toggle(anna)).toBe(false)
    expect(wishlist.has('a')).toBe(false)
    expect(wishlist.count).toBe(0)
  })

  it('does not keep a product twice', () => {
    const wishlist = useWishlist()
    wishlist.add(anna)
    wishlist.add(anna)
    expect(wishlist.count).toBe(1)
  })

  it('saves the list in the browser and the next visit starts from it', () => {
    useWishlist().add(anna)
    expect(stored()).toEqual([anna])

    setActivePinia(createPinia())
    expect(useWishlist().items).toEqual([anna])
  })

  it('removeMany drops several products at once', () => {
    const wishlist = useWishlist()
    wishlist.add(anna)
    wishlist.add(clara)

    wishlist.removeMany(['a', 'unknown'])

    expect(wishlist.items).toEqual([clara])
    expect(stored()).toEqual([clara])
  })

  it('ignores damaged stored data', () => {
    for (const value of ['not json', '{"a":1}', 'null']) {
      localStorage.setItem(WISHLIST_KEY, value)
      setActivePinia(createPinia())
      expect(useWishlist().items, value).toEqual([])
    }
    // entries that are not whole products are skipped, the good ones stay
    localStorage.setItem(WISHLIST_KEY, '[1,"x",{"id":"a"},{"id":"b","collection":"q","slug":"s"}]')
    setActivePinia(createPinia())
    expect(useWishlist().items).toEqual([{ id: 'b', collection: 'q', slug: 's' }])
  })

  it('keeps working in memory when the storage is not available', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const wishlist = useWishlist()

    expect(() => wishlist.add(anna)).not.toThrow()
    expect(wishlist.has('a')).toBe(true)
    setItem.mockRestore()
  })

  it('reload takes over a change made in another tab', () => {
    const wishlist = useWishlist()
    wishlist.add(anna)

    localStorage.setItem(WISHLIST_KEY, JSON.stringify([clara]))
    wishlist.reload()

    expect(wishlist.items).toEqual([clara])
  })
})
