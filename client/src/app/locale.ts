import { computed, inject, type InjectionKey } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { currentLocale } from '@shared/api'
import type { SetLocaleOptions } from '@shared/i18n'
import { DEFAULT_LOCALE, isLocale } from '@shared/i18n/locale'
import type { Locale } from '@shared/types'

// main.ts provides the function that loads a locale's messages and makes it the current one.
export const setLocaleKey: InjectionKey<(locale: Locale, options?: SetLocaleOptions) => Promise<void>> =
  Symbol('setLocale')

export function useSetLocale() {
  const setLocale = inject(setLocaleKey)
  if (!setLocale) throw new Error('setLocale is not provided')
  return setLocale
}

// The locale the visitor chose with a URL prefix, if any (`/ua/collections`).
export function useUrlLocale() {
  const route = useRoute()
  return computed(() => (isLocale(route.params.locale) ? route.params.locale : undefined))
}

// Internal links keep the locale prefix of the page they are on, so shared URLs keep their language.
export function useLocalePath() {
  const urlLocale = useUrlLocale()
  return (path: string): string => (urlLocale.value ? `/${urlLocale.value}${path === '/' ? '' : path}` : path)
}

const LOCALE_PREFIX = /^\/(en|ua|ru|ro)(?=\/|$)/

// The path of a page in another language. Ukrainian, the default, lives at the unprefixed URL (its canonical one),
// the others at a prefixed one, so the URL says which language it is.
export function pathInLocale(path: string, locale: Locale): string {
  const rest = path.replace(LOCALE_PREFIX, '')
  if (locale === DEFAULT_LOCALE) return rest || '/'
  return `/${locale}${rest === '/' ? '' : rest}`
}

// The real link to the current page in another language, for crawlers and "open in a new tab".
export function useLanguageHref() {
  const route = useRoute()
  const router = useRouter()
  return (locale: Locale): string =>
    router.resolve({ path: pathInLocale(route.path, locale), query: route.query, hash: route.hash }).href
}

// Moves to the current page in another language.
export function useSwitchLanguage() {
  const route = useRoute()
  const router = useRouter()
  const setLocale = useSetLocale()

  return async (locale: Locale) => {
    const path = pathInLocale(route.path, locale)
    if (locale === currentLocale.value && path === route.path) return
    await setLocale(locale)
    await router.replace({ path, query: route.query, hash: route.hash })
  }
}
