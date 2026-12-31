import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import { CONSENT_KEY } from './analytics'

const ID = 'G-TEST12345'
const Stub = { template: '<div />' }

type Analytics = typeof import('./analytics')

// the module keeps its state at module level, so each test gets a fresh copy
async function load(options: { id?: string; stored?: string } = {}) {
  vi.resetModules()
  if (options.stored) localStorage.setItem(CONSENT_KEY, options.stored)
  if (options.id) {
    const meta = document.createElement('meta')
    meta.name = 'ga-measurement-id'
    meta.content = options.id
    document.head.appendChild(meta)
  }
  const analytics: Analytics = await import('./analytics')
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: Stub },
      { path: '/contacts', component: Stub },
    ],
  })
  analytics.initAnalytics(router)
  // goes to a page that sets its title, as the views do
  const visit = async (path: string, title = `Title of ${path}`) => {
    await router.push(path)
    document.title = title
    analytics.reportPageView()
  }
  return { analytics, router, visit }
}

const gtagScripts = () => document.head.querySelectorAll('script[src*="googletagmanager.com"]')
const sentEvents = () =>
  (window.dataLayer ?? []).map((entry) => Array.from(entry as ArrayLike<unknown>)).filter((call) => call[0] === 'event')

describe('analytics', () => {
  beforeEach(() => {
    localStorage.clear()
    document.head.innerHTML = ''
    delete window.dataLayer
    delete window.gtag
  })
  afterEach(() => {
    document.cookie = '_ga=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'
  })

  it('does nothing without a measurement ID', async () => {
    const { analytics, router } = await load()
    await router.push('/')
    analytics.setConsent('granted')
    analytics.trackEvent('contact_click', { channel: 'email' })

    expect(analytics.analyticsConfigured.value).toBe(false)
    expect(analytics.bannerVisible.value).toBe(false)
    expect(gtagScripts()).toHaveLength(0)
    expect(window.dataLayer).toBeUndefined()
  })

  it('shows the banner and loads nothing until a choice is made', async () => {
    const { analytics, router } = await load({ id: ID })
    await router.push('/')
    analytics.trackEvent('contact_click', { channel: 'email' })

    expect(analytics.bannerVisible.value).toBe(true)
    expect(gtagScripts()).toHaveLength(0)
    expect(window.dataLayer).toBeUndefined()
  })

  it('loads gtag after Accept and leaves the open page to gtag.js, which reports it itself', async () => {
    const { analytics, visit } = await load({ id: ID })
    await visit('/')
    analytics.setConsent('granted')
    await visit('/contacts')

    expect(analytics.bannerVisible.value).toBe(false)
    expect(localStorage.getItem(CONSENT_KEY)).toBe('granted')
    expect(gtagScripts()).toHaveLength(1)
    expect(sentEvents()).toEqual([
      [
        'event',
        'page_view',
        { page_location: `${location.origin}/contacts`, page_path: '/contacts', page_title: 'Title of /contacts' },
      ],
    ])
  })

  it('sends one page view per route change after the first page, with no query string', async () => {
    const { analytics, visit } = await load({ id: ID, stored: 'granted' })
    await visit('/')
    await visit('/contacts?product=Diana')
    await visit('/')
    analytics.trackEvent('generate_lead', { method: 'contact_form' })

    expect(sentEvents().map((call) => call[1] === 'page_view' && (call[2] as { page_path: string }).page_path)).toEqual(
      ['/contacts', '/', false],
    )
    expect(sentEvents()[2]).toEqual(['event', 'generate_lead', { method: 'contact_form' }])
  })

  it('waits for the title of the new page, and not for that of a language still being switched to', async () => {
    const { analytics, router } = await load({ id: ID, stored: 'granted' })
    const { currentLocale } = await import('@shared/api')
    await router.push('/')
    await router.push('/contacts')
    expect(sentEvents()).toHaveLength(0)

    document.title = 'Contacts'
    analytics.reportPageView()
    analytics.reportPageView()
    expect(sentEvents().map((call) => (call[2] as { page_title: string }).page_title)).toEqual(['Contacts'])

    currentLocale.value = 'en'
    await router.push('/')
    analytics.reportPageView()
    expect(sentEvents()).toHaveLength(1)
  })

  it('sends nothing after Decline and removes the _ga cookies', async () => {
    const { analytics, visit } = await load({ id: ID, stored: 'granted' })
    await visit('/')
    await visit('/contacts')
    document.cookie = '_ga=GA1.1.1; path=/'
    const before = sentEvents().length
    expect(before).toBe(1)

    analytics.setConsent('denied')
    await visit('/')
    analytics.trackEvent('contact_click', { channel: 'phone' })

    expect(sentEvents()).toHaveLength(before)
    expect(document.cookie).not.toContain('_ga=')
    expect((window as unknown as Record<string, unknown>)[`ga-disable-${ID}`]).toBe(true)
  })

  it('lets the visitor reopen the banner', async () => {
    const { analytics } = await load({ id: ID, stored: 'denied' })
    expect(analytics.bannerVisible.value).toBe(false)

    analytics.openConsentSettings()
    expect(analytics.bannerVisible.value).toBe(true)
  })
})
