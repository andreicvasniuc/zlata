import { defineStore } from 'pinia'

// A saved product. The slugs build the link, the id survives a rename of the product (its slug follows its name).
export interface SavedItem {
  id: string
  collection: string
  slug: string
}

export const WISHLIST_KEY = 'zlata.wishlist'

const isSavedItem = (value: unknown): value is SavedItem => {
  const item = value as Partial<SavedItem> | null
  return (
    !!item &&
    typeof item.id === 'string' &&
    item.id !== '' &&
    typeof item.collection === 'string' &&
    typeof item.slug === 'string'
  )
}

// Storage can be missing or throw (private windows, blocked site data): the list then lives in memory only.
function read(): SavedItem[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(WISHLIST_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isSavedItem) : []
  } catch {
    return []
  }
}

function write(items: SavedItem[]): void {
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(items))
  } catch {
    // keep the list in memory
  }
}

// "Saved" dresses of a visitor, kept in this browser only: the public site has no accounts.
export const useWishlist = defineStore('wishlist', {
  state: () => ({ items: read() }),
  getters: {
    count: (state) => state.items.length,
  },
  actions: {
    has(id: string): boolean {
      return this.items.some((item) => item.id === id)
    },
    add(item: SavedItem) {
      if (this.has(item.id)) return
      this.items.push({ id: item.id, collection: item.collection, slug: item.slug })
      write(this.items)
    },
    remove(id: string) {
      this.removeMany([id])
    },
    removeMany(ids: string[]) {
      const next = this.items.filter((item) => !ids.includes(item.id))
      if (next.length === this.items.length) return
      this.items = next
      write(next)
    },
    toggle(item: SavedItem): boolean {
      if (this.has(item.id)) {
        this.remove(item.id)
        return false
      }
      this.add(item)
      return true
    },
    // another tab changed the list
    reload() {
      this.items = read()
    },
  },
})
