import { useI18n } from 'vue-i18n'
import type { Collection, Product } from '@shared/types'
import { formatTitle } from './usePageTitle'

// A title the admin typed, as plain text: no tags, one space between words. Blank means "use the template".
const own = (text?: string | null): string => (text ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

// The titles of the catalog pages: what the page is, in the language of the visitor. Rails renders the same titles
// into the HTML shell (PageMeta, config/locales/seo.*.yml), so the title does not change when the app takes over.
export function useSeoTitles() {
  const { t } = useI18n()

  return {
    collection: (collection: Pick<Collection, 'name' | 'seo_title' | 'has_accessories'>) =>
      own(collection.seo_title) ||
      t(collection.has_accessories ? 'SEO_ACCESSORY_COLLECTION_TITLE' : 'SEO_COLLECTION_TITLE', {
        name: collection.name,
      }),
    product: (
      collection: Pick<Collection, 'name' | 'has_accessories'>,
      product: Pick<Product, 'name' | 'seo_title'>,
    ) =>
      own(product.seo_title) ||
      t(collection.has_accessories ? 'SEO_ACCESSORY_TITLE' : 'SEO_PRODUCT_TITLE', {
        name: product.name,
        collection: collection.name,
      }),
    notFound: () => formatTitle(t('LONG_SITE_NAME'), t('NOT_FOUND')),
  }
}
