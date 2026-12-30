import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { currentLocale } from '@shared/api'
import { mountWithApp } from '../test/helpers'
import LanguageSelector from './LanguageSelector.vue'

describe('LanguageSelector', () => {
  afterEach(() => document.body.replaceChildren())

  it('shows all four languages as text codes, no flags', async () => {
    const { wrapper } = await mountWithApp(LanguageSelector)

    expect(wrapper.findAll('a').map((link) => link.text())).toEqual(['EN', 'UA', 'RO', 'RU'])
    expect(wrapper.findAll('a').map((link) => link.attributes('data-locale'))).toEqual(['en', 'ua', 'ro', 'ru'])
    expect(wrapper.find('img').exists()).toBe(false)
  })

  it('names every language in full for screen readers and marks the current one', async () => {
    const { wrapper } = await mountWithApp(LanguageSelector, { locale: 'ua' })

    expect(wrapper.get('a[data-locale="ua"]').attributes('aria-label')).toBe('Українська')
    expect(wrapper.get('a[data-locale="ua"]').attributes('aria-current')).toBe('true')
    expect(wrapper.get('a[data-locale="ua"]').classes()).toContain('active')
    expect(wrapper.get('a[data-locale="en"]').attributes('aria-current')).toBeUndefined()
  })

  it('switches the locale and moves to the same page with the new locale prefix', async () => {
    const { wrapper, router, setLocale } = await mountWithApp(LanguageSelector, { path: '/collections?x=1' })

    await wrapper.get('a[data-locale="ro"]').trigger('click')
    await flushPromises()

    expect(setLocale).toHaveBeenCalledWith('ro')
    expect(currentLocale.value).toBe('ro')
    expect(router.currentRoute.value.fullPath).toBe('/ro/collections?x=1')
  })

  it('keeps the collection and product when the language changes', async () => {
    const { wrapper, router } = await mountWithApp(LanguageSelector, {
      path: '/ua/collection-queen/diana',
      locale: 'ua',
    })

    await wrapper.get('a[data-locale="en"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.fullPath).toBe('/en/collection-queen/diana')
  })

  it('links every language to the same page for crawlers: Ukrainian unprefixed, the rest prefixed', async () => {
    const { wrapper } = await mountWithApp(LanguageSelector, { path: '/ro/collections?x=1#top', locale: 'ro' })

    const hrefs = Object.fromEntries(wrapper.findAll('a').map((link) => [link.attributes('data-locale'), link.attributes('href')]))
    expect(hrefs).toEqual({
      en: '/en/collections?x=1#top',
      ua: '/collections?x=1#top',
      ro: '/ro/collections?x=1#top',
      ru: '/ru/collections?x=1#top',
    })
    expect(wrapper.get('a[data-locale="ua"]').attributes('hreflang')).toBe('uk')
  })

  it('links Ukrainian and the other languages of the home page', async () => {
    const { wrapper } = await mountWithApp(LanguageSelector, { path: '/en', locale: 'en' })

    expect(wrapper.get('a[data-locale="ua"]').attributes('href')).toBe('/')
    expect(wrapper.get('a[data-locale="ru"]').attributes('href')).toBe('/ru')
  })

  it('moves to the unprefixed URL when Ukrainian is chosen', async () => {
    const { wrapper, router } = await mountWithApp(LanguageSelector, { path: '/en/collection-queen/diana' })

    await wrapper.get('a[data-locale="ua"]').trigger('click')
    await flushPromises()

    expect(router.currentRoute.value.fullPath).toBe('/collection-queen/diana')
  })

  it('does nothing when the current language is chosen again', async () => {
    const { wrapper, setLocale } = await mountWithApp(LanguageSelector, { path: '/ro/contacts', locale: 'ro' })

    await wrapper.get('a[data-locale="ro"]').trigger('click')
    await flushPromises()

    expect(setLocale).not.toHaveBeenCalled()
  })

  it('leaves a click with a modifier key to the browser', async () => {
    const { wrapper, setLocale } = await mountWithApp(LanguageSelector, { path: '/collections' })

    await wrapper.get('a[data-locale="ro"]').trigger('click', { ctrlKey: true })
    await flushPromises()

    expect(setLocale).not.toHaveBeenCalled()
  })
})
