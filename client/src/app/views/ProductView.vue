<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import { collectionsApi, colorsApi, productInfoApi, sizesApi } from '@shared/api/resources/public'
import type { Collection, ProductInfo } from '@shared/types'
import NotFoundContent from '../components/NotFoundContent.vue'
import PageLayout from '../components/PageLayout.vue'
import ProductDetails, { type ProductWithExtras } from '../components/ProductDetails.vue'
import ProductNavigation from '../components/ProductNavigation.vue'
import { useActiveSection } from '../composables/useActiveSection'
import { NotFoundError, useLoader } from '../composables/useLoader'
import { useDocumentTitle } from '../composables/usePageTitle'
import { useSeoTitles } from '../composables/useSeoTitles'
import { coverFirst } from '../product'

const { t } = useI18n()
const route = useRoute()

interface Loaded {
  collection: Collection
  product: ProductWithExtras
  index: number
  infoDefaults?: ProductInfo
}

const { data, loading, notFound, failed } = useLoader<Loaded>(
  async () => {
    const [{ collection }, { colors }, { sizes }, infoDefaults] = await Promise.all([
      collectionsApi.get(String(route.params.collection)),
      colorsApi.list(),
      sizesApi.list(),
      // the sections are optional: without the defaults they show only the texts of the product
      productInfoApi.get().then(
        ({ product_info }) => product_info,
        () => undefined,
      ),
    ])
    // only published products take part in the site, including the previous / next navigation
    const products = (collection?.products ?? []).filter((item) => item.published)
    const index = products.findIndex((item) => item.slug === route.params.product)
    const found = products[index]
    if (!collection?.published || !found) throw new NotFoundError('product not found')

    const product: ProductWithExtras = {
      ...found,
      images: coverFirst(found.images),
      colors: (colors ?? []).filter((color) => found.color_ids?.includes(color.id)),
      sizes: (sizes ?? []).filter((size) => found.size_ids?.includes(size.id)),
    }
    return { collection: { ...collection, products }, product, index, infoDefaults }
  },
  { page: true },
)

const missing = computed(() => notFound.value || failed.value)
const title = computed(() => (missing.value ? t('NOT_FOUND') : data.value?.product.name))
const seoTitles = useSeoTitles()
useDocumentTitle(() =>
  missing.value
    ? seoTitles.notFound()
    : data.value
      ? seoTitles.product(data.value.collection, data.value.product)
      : undefined,
)
useActiveSection(() =>
  data.value ? (data.value.collection.has_accessories ? 'accessories' : 'collections') : undefined,
)

const breadcrumb = computed(() => {
  if (!data.value) return undefined
  const { collection, product } = data.value
  const isAccessories = collection.has_accessories
  return [
    {
      name: t(isAccessories ? 'ALL_ACCESSORIES' : 'ALL_COLLECTIONS'),
      url: isAccessories ? '/accessories' : '/collections',
    },
    { name: collection.name, url: `/${collection.slug}` },
    { name: product.name },
  ]
})
</script>

<template>
  <PageLayout :heading="missing ? title : undefined" :breadcrumb="breadcrumb" :loading="loading" :compact="!missing">
    <template #aside>
      <ProductNavigation
        v-if="data && data.collection.products!.length > 1"
        :collection="data.collection"
        :index="data.index"
      />
    </template>

    <NotFoundContent v-if="missing" />
    <ProductDetails
      v-else-if="data"
      :product="data.product"
      :collection-name="data.collection.name"
      :collection-slug="data.collection.slug"
      :accessory="data.collection.has_accessories"
      :info-defaults="data.infoDefaults"
    />
  </PageLayout>
</template>
