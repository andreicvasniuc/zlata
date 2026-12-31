import { watch, type MaybeRefOrGetter, toValue } from 'vue'
import { useI18n } from 'vue-i18n'
import { reportPageView } from '../analytics'

// `<site name>` on the home page, `<page title> | <site name>` everywhere else. Rails renders the same format into
// the HTML shell, so the title does not jump when the app takes over.
export const formatTitle = (siteName: string, pageTitle?: string): string =>
  pageTitle ? `${pageTitle} | ${siteName}` : siteName

// the page view is counted with the title of its own page
const setTitle = (title: string) => {
  document.title = title
  reportPageView()
}

export function usePageTitle(pageTitle?: MaybeRefOrGetter<string | undefined>) {
  const { t } = useI18n()
  watch(() => formatTitle(t('LONG_SITE_NAME'), pageTitle ? toValue(pageTitle) : undefined), setTitle, {
    immediate: true,
  })
}

// A title that is complete as it is. While it is undefined (the data is still loading) the title Rails rendered stays.
export function useDocumentTitle(title: MaybeRefOrGetter<string | undefined>) {
  watch(
    () => toValue(title),
    (value) => value && setTitle(value),
    { immediate: true },
  )
}
