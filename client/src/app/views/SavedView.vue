<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { FetchError } from '@shared/api'
import { collectionsApi, savedPageApi } from '@shared/api/resources/public'
import ItemGrid, { type GridItem } from '../components/ItemGrid.vue'
import { trackEvent } from '../analytics'
import PageLayout from '../components/PageLayout.vue'
import { useLoader } from '../composables/useLoader'
import { usePageTitle } from '../composables/usePageTitle'
import { usePriceLabel } from '../composables/usePriceLabel'
import { useLocalePath } from '../locale'
import { useWishlist } from '../stores/wishlist'

const { t } = useI18n()
const localePath = useLocalePath()
const priceLabel = usePriceLabel()
const wishlist = useWishlist()

const title = computed(() => t('SAVED_ITEMS'))
usePageTitle(title)

const isNotFound = (reason: unknown) => reason instanceof FetchError && reason.status === 404

// The list holds only slugs and ids, so the products are read from their collections (once per collection).
// A product that was deleted or unpublished is dropped from the list; a failed request keeps it for the next visit.
// The intro is loaded alongside; if its request fails, only the intro is hidden.
const { data, loading } = useLoader(async () => {
  const saved = [...wishlist.items]
  const slugs = [...new Set(saved.map((item) => item.collection))]
  const [page, ...results] = await Promise.allSettled([
    savedPageApi.get(),
    ...slugs.map((slug) => collectionsApi.get(slug)),
  ])
  const intro = page.status === 'fulfilled' ? page.value.saved_page?.intro?.trim() || undefined : undefined

  const gone: string[] = []
  const items: GridItem[] = []
  let failed = false

  for (const item of saved) {
    const result = results[slugs.indexOf(item.collection)]!
    if (result.status === 'rejected') {
      if (isNotFound(result.reason)) gone.push(item.id)
      else failed = true
      continue
    }
    const collection = result.value.collection
    const products = collection?.published ? (collection.products ?? []).filter((product) => product.published) : []
    const product =
      products.find((candidate) => candidate.id === item.id) ??
      products.find((candidate) => candidate.slug === item.slug)
    if (!collection || !product) {
      gone.push(item.id)
      continue
    }
    items.push({
      id: item.id,
      name: product.name,
      url: `/${collection.slug}/${product.slug}`,
      image: product.cover_image?.url,
      price: priceLabel(product),
      save: { id: item.id, collection: collection.slug, slug: product.slug },
    })
  }

  wishlist.removeMany(gone)
  // the most recently saved first
  return { items: items.reverse(), failed, intro }
})

// removing a card takes effect at once, without a new request
const items = computed(() => (data.value?.items ?? []).filter((item) => wishlist.has(item.id)))
const failed = computed(() => !!data.value?.failed || (!loading.value && !data.value))
// the intro and the button are for a list with dresses in it; the empty state has its own text
const intro = computed(() => (items.value.length ? data.value?.intro : undefined))
// the fitting request names the dresses that are listed, in the order of the cards
const fitting = computed(() => ({
  path: localePath('/contacts'),
  query: { fitting: items.value.map((item) => item.name) },
}))
</script>

<template>
  <PageLayout :heading="title" :breadcrumb="[{ name: title }]" :lead="intro" :loading="loading">
    <!-- the heart of a card takes it off the list, and the card goes at once -->
    <ItemGrid v-if="items.length" :items="items" />

    <div v-if="items.length" class="saved-book">
      <RouterLink
        :to="fitting"
        class="btn btn-primary"
        data-testid="book-saved"
        @click="trackEvent('fitting_request', { item_count: items.length })"
        >{{ t('BOOK_SAVED') }}</RouterLink
      >
    </div>

    <p v-if="failed" class="saved-note" role="alert">{{ t('LOAD_FAILED') }}</p>
    <div v-else-if="!items.length" class="saved-empty" data-testid="saved-empty">
      <p>{{ t('SAVED_EMPTY') }}</p>
      <RouterLink :to="localePath('/collections')" class="btn btn-primary">{{ t('VIEW_ALL_COLLECTIONS') }}</RouterLink>
    </div>
  </PageLayout>
</template>

<style>
.saved-empty,
.saved-note {
  padding: 24px 0 48px;
  text-align: center;
  color: var(--color-ink-soft);
}
.saved-empty p {
  margin-bottom: 24px;
}
.saved-book {
  margin-top: 48px;
  text-align: center;
}
</style>
