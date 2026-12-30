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
  return { analytics, router }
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
    const { analytics, router } = await load({ id: ID })
    await router.push('/')
    analytics.setConsent('granted')
    await router.push('/contacts')

    expect(analytics.bannerVisible.value).toBe(false)
    expect(localStorage.getItem(CONSENT_KEY)).toBe('granted')
    expect(gtagScripts()).toHaveLength(1)
    expect(sentEvents()).toEqual([
      ['event', 'page_view', { page_location: `${location.origin}/contacts`, page_path: '/contacts' }],
    ])
  })

  it('sends one page view per route change after the first page, with no query string', async () => {
    const { analytics, router } = await load({ id: ID, stored: 'granted' })
    await router.push('/')
    await router.push('/contacts?product=Diana')
    await router.push('/')
    analytics.trackEvent('generate_lead', { method: 'contact_form' })

    expect(sentEvents().map((call) => call[1] === 'page_view' && (call[2] as { page_path: string }).page_path)).toEqual(
      ['/contacts', '/', false],
    )
    expect(sentEvents()[2]).toEqual(['event', 'generate_lead', { method: 'contact_form' }])
  })

  it('sends nothing after Decline and removes the _ga cookies', async () => {
    const { analytics, router } = await load({ id: ID, stored: 'granted' })
    await router.push('/')
    await router.push('/contacts')
    document.cookie = '_ga=GA1.1.1; path=/'
    const before = sentEvents().length
    expect(before).toBe(1)

    analytics.setConsent('denied')
    await router.push('/')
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
