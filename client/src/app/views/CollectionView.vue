<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { collectionsApi } from '@shared/api/resources/public'
import ItemGrid, { type GridItem } from '../components/ItemGrid.vue'
import NotFoundContent from '../components/NotFoundContent.vue'
import PageLayout from '../components/PageLayout.vue'
import { NotFoundError, useLoader } from '../composables/useLoader'
import { useDocumentTitle } from '../composables/usePageTitle'
import { useSeoTitles } from '../composables/useSeoTitles'
import { useActiveSection } from '../composables/useActiveSection'
import { usePriceLabel } from '../composables/usePriceLabel'

const { t } = useI18n()
const route = useRoute()
const priceLabel = usePriceLabel()

const { data, loading, notFound, failed } = useLoader(
  async () => {
    const { collection } = await collectionsApi.get(String(route.params.collection))
    // unpublished collections are not part of the site
    if (!collection?.published) throw new NotFoundError('not published')
    return collection
  },
  { page: true },
)

const collection = computed(() => data.value)
const missing = computed(() => notFound.value || failed.value || (!loading.value && !collection.value))

const title = computed(() => (missing.value ? t('NOT_FOUND') : collection.value?.name))
const seoTitles = useSeoTitles()
useDocumentTitle(() =>
  missing.value ? seoTitles.notFound() : collection.value ? seoTitles.collection(collection.value) : undefined,
)
useActiveSection(() =>
  collection.value ? (collection.value.has_accessories ? 'accessories' : 'collections') : undefined,
)

const items = computed<GridItem[]>(() =>
  (collection.value?.products ?? [])
    .filter((product) => product.published)
    .map((product) => ({
      id: product.id,
      name: product.name,
      url: `/${collection.value?.slug}/${product.slug}`,
      image: product.cover_image?.url,
      price: priceLabel(product),
      save: { id: product.id, collection: collection.value?.slug ?? '', slug: product.slug },
    })),
)

const breadcrumb = computed(() => {
  if (!collection.value) return undefined
  const isAccessories = collection.value.has_accessories
  return [
    {
      name: t(isAccessories ? 'ALL_ACCESSORIES' : 'ALL_COLLECTIONS'),
      url: isAccessories ? '/accessories' : '/collections',
    },
    { name: collection.value.name },
  ]
})
</script>

<template>
  <PageLayout
    :heading="title"
    :breadcrumb="breadcrumb"
    :lead="missing ? undefined : collection?.description"
    :loading="loading"
  >
    <NotFoundContent v-if="missing" />
    <ItemGrid v-else :items="items" :eager="3" />
  </PageLayout>
</template>
