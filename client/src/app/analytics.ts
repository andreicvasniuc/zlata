// Google Analytics 4 for the public site, behind a consent choice.
//
// - Nothing happens unless Rails put a measurement ID into the page (`<meta name="ga-measurement-id">`, from the
//   GA_MEASUREMENT_ID variable). Without it there is no banner, no script and no events: local, test and admin.
// - The gtag.js script is not even requested until the visitor accepts. Declining (or withdrawing) stops all events and
//   removes the `_ga` cookies.
// - Page views: gtag.js itself reports the page that is open when it starts. Every later route change is sent by hand,
//   once (history-change tracking is turned off in the GA4 stream, so GA does not see SPA navigation), when the new
//   page has set its title. Only the path is sent, never the query string.
// - Events carry fixed labels only (a channel, a network, a count): never a name, email, phone or message text.
import { computed, ref } from 'vue'
import type { Router } from 'vue-router'
import { currentLocale } from '@shared/api'
import { DEFAULT_LOCALE, isLocale } from '@shared/i18n/locale'
import type { Locale } from '@shared/types'

export type Consent = 'granted' | 'denied'
type EventParams = Record<string, string | number>

export const CONSENT_KEY = 'zlata.analytics-consent'

const readConsent = (): Consent | undefined => {
  try {
    const value = localStorage.getItem(CONSENT_KEY)
    return value === 'granted' || value === 'denied' ? value : undefined
  } catch {
    return undefined
  }
}

export const consent = ref<Consent | undefined>(readConsent())
const configured = ref(false)
const settingsOpen = ref(false)

// the banner shows until a choice is made, and again when the visitor asks to change it
export const analyticsConfigured = computed(() => configured.value)
export const bannerVisible = computed(() => configured.value && (consent.value === undefined || settingsOpen.value))

let measurementId: string | undefined
let started = false
let currentPath: string | undefined
let currentPathLocale: Locale = DEFAULT_LOCALE
let lastSentPath: string | undefined

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

const isActive = () => !!measurementId && started && consent.value === 'granted' && !!window.gtag

const setDisabled = (disabled: boolean) => {
  if (measurementId) (window as unknown as Record<string, unknown>)[`ga-disable-${measurementId}`] = disabled
}

function start() {
  if (started || !measurementId) return
  started = true
  // gtag.js sends its own page_view for the page that is open when it starts (the stream's page-load tracking can't be
  // switched off, and `send_page_view: false` doesn't stop it), so that page must not be sent a second time
  lastSentPath = location.pathname
  window.dataLayer = window.dataLayer ?? []
  // gtag.js reads the `arguments` object itself, so a rest parameter cannot stand in for it
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', measurementId, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.appendChild(script)
}

function clearAnalyticsCookies() {
  const hostParts = location.hostname.split('.')
  const domains = [
    location.hostname,
    ...hostParts.slice(1).map((_, index) => `.${hostParts.slice(index + 1).join('.')}`),
  ]
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0]?.trim()
    if (!name || !/^_ga(_|$)/.test(name)) continue
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
    for (const domain of domains) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`
    }
  }
}

// Called whenever a page sets its title: right after the navigation the title is still the previous page's.
export function reportPageView() {
  if (!isActive() || !currentPath || currentPath === lastSentPath) return
  // after back / forward to another language the page is drawn once more, with its title in that language
  if (currentPathLocale !== currentLocale.value) return
  lastSentPath = currentPath
  window.gtag!('event', 'page_view', {
    page_location: `${location.origin}${currentPath}`,
    page_path: currentPath,
    page_title: document.title,
  })
}

// Call before the router is installed, so the first navigation is seen too.
export function initAnalytics(router: Router) {
  const id = document.querySelector<HTMLMetaElement>('meta[name="ga-measurement-id"]')?.content.trim()
  if (!id) return

  measurementId = id
  configured.value = true
  router.afterEach((to, _from, failure) => {
    if (failure) return
    currentPath = to.path
    currentPathLocale = isLocale(to.params.locale) ? to.params.locale : DEFAULT_LOCALE
  })
  if (consent.value === 'granted') start()
}

export function setConsent(choice: Consent) {
  consent.value = choice
  settingsOpen.value = false
  try {
    localStorage.setItem(CONSENT_KEY, choice)
  } catch {
    // the choice then holds until the page is closed
  }
  if (!configured.value) return

  if (choice === 'granted') {
    setDisabled(false)
    start()
  } else if (started) {
    setDisabled(true)
    clearAnalyticsCookies()
  }
}

export const openConsentSettings = () => {
  settingsOpen.value = true
}

export function trackEvent(name: string, params: EventParams = {}) {
  if (isActive()) window.gtag!('event', name, params)
}

// "ti-instagram" -> "instagram"
export const networkLabel = (item: { css_class?: string; name: string }): string =>
  (item.css_class || item.name).replace(/^ti-/, '').toLowerCase()
