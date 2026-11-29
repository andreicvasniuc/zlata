import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountWithApp } from '../test/helpers'
import { useNotifier } from '../stores/notifier'
import { useWishlist } from '../stores/wishlist'
import ProductActions from './ProductActions.vue'

const props = { id: 'a', slug: 'anna', collectionSlug: 'queen', name: 'Anna' }

const setNavigator = (values: Record<string, unknown>) => {
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(navigator, key, { value, configurable: true })
  }
}

beforeEach(() => localStorage.clear())
afterEach(() => {
  document.body.replaceChildren()
  setNavigator({ share: undefined, clipboard: undefined })
})

describe('ProductActions: save', () => {
  it('saves and un-saves the product and shows which state it is in', async () => {
    const { wrapper, pinia } = await mountWithApp(ProductActions, { props })
    const save = wrapper.get('[data-testid="save"]')
    expect(save.text()).toBe('Save')
    expect(save.attributes('aria-pressed')).toBe('false')
    expect(save.get('svg').classes()).not.toContain('heart-saved')

    await save.trigger('click')
    expect(useWishlist(pinia).items).toEqual([{ id: 'a', collection: 'queen', slug: 'anna' }])
    expect(save.text()).toBe('Saved')
    expect(save.attributes('aria-pressed')).toBe('true')
    // the heart is filled and coloured while saved
    expect(save.get('svg').classes()).toContain('heart-saved')

    await save.trigger('click')
    expect(useWishlist(pinia).count).toBe(0)
    expect(save.text()).toBe('Save')
    expect(save.get('svg').classes()).not.toContain('heart-saved')
  })

  it('shows a product that is already on the list as saved', async () => {
    localStorage.setItem('zlata.wishlist', JSON.stringify([{ id: 'a', collection: 'queen', slug: 'anna' }]))
    const { wrapper } = await mountWithApp(ProductActions, { props })

    expect(wrapper.get('[data-testid="save"]').attributes('aria-pressed')).toBe('true')
  })
})

describe('ProductActions: share', () => {
  it('opens the share sheet of the device with the page address, without query and hash', async () => {
    const share = vi.fn().mockResolvedValue(undefined)
    setNavigator({ share })
    window.history.replaceState({}, '', '/en/queen/anna?utm_source=x#top')
    const { wrapper } = await mountWithApp(ProductActions, { props })

    await wrapper.get('[data-testid="share"]').trigger('click')

    expect(share).toHaveBeenCalledWith({ title: 'Anna', url: `${window.location.origin}/en/queen/anna` })
  })

  it('copies the link when there is no share sheet, and says so', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    setNavigator({ share: undefined, clipboard: { writeText } })
    window.history.replaceState({}, '', '/queen/anna')
    const { wrapper, pinia } = await mountWithApp(ProductActions, { props })

    await wrapper.get('[data-testid="share"]').trigger('click')
    await flushPromises()

    expect(writeText).toHaveBeenCalledWith(`${window.location.origin}/queen/anna`)
    expect(useNotifier(pinia).toasts.map((toast) => [toast.kind, toast.text])).toEqual([
      ['success', 'Link copied to the clipboard.'],
    ])
  })

  it('does nothing more when the visitor closes the share sheet', async () => {
    const writeText = vi.fn()
    setNavigator({
      share: vi.fn().mockRejectedValue(new DOMException('closed', 'AbortError')),
      clipboard: { writeText },
    })
    const { wrapper, pinia } = await mountWithApp(ProductActions, { props })

    await wrapper.get('[data-testid="share"]').trigger('click')
    await flushPromises()

    expect(writeText).not.toHaveBeenCalled()
    expect(useNotifier(pinia).toasts).toHaveLength(0)
  })

  it('falls back to copying when the share sheet fails, and reports it when copying fails too', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('denied'))
    setNavigator({ share: vi.fn().mockRejectedValue(new Error('broken')), clipboard: { writeText } })
    const { wrapper, pinia } = await mountWithApp(ProductActions, { props })

    await wrapper.get('[data-testid="share"]').trigger('click')
    await flushPromises()

    expect(writeText).toHaveBeenCalled()
    expect(useNotifier(pinia).toasts.map((toast) => toast.kind)).toEqual(['error'])
  })

  it('reports a failure when the browser has neither', async () => {
    const { wrapper, pinia } = await mountWithApp(ProductActions, { props })

    await wrapper.get('[data-testid="share"]').trigger('click')
    await flushPromises()

    expect(useNotifier(pinia).toasts.map((toast) => toast.kind)).toEqual(['error'])
  })
})
