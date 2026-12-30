<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { instagramSectionApi, socialNetworkingsApi, stepsSectionApi } from '@shared/api/resources/public'
import HeroSlider from '../components/HeroSlider.vue'
import InstagramSection from '../components/InstagramSection.vue'
import PageLayout from '../components/PageLayout.vue'
import StepsSection from '../components/StepsSection.vue'
import TopProducts from '../components/TopProducts.vue'
import { useLoader } from '../composables/useLoader'
import { useDocumentTitle } from '../composables/usePageTitle'

const { t } = useI18n()
useDocumentTitle(() => t('SEO_HOME_TITLE'))

// Nothing is shown while it loads, when the section is unpublished (`null`) or when the request fails: the home page
// goes on without it.
const { data: stepsSection } = useLoader(async () => (await stepsSectionApi.get()).steps_section ?? undefined)
const { data: instagramSection } = useLoader(
  async () => (await instagramSectionApi.get()).instagram_section ?? undefined,
)

// The profile is set up once, in the admin's social networks: the handle and the link of the section come from it. Without
// it the section shows just the photos.
const { data: socialNetworkings } = useLoader(async () => (await socialNetworkingsApi.list()).social_networkings ?? [])
const instagramProfileUrl = computed(
  () => socialNetworkings.value?.find((network) => network.css_class === 'ti-instagram')?.url,
)
</script>

<template>
  <PageLayout bare>
    <!-- the slide titles are headings of their own; the page itself is named for screen readers -->
    <h1 class="sr-only">{{ t('LONG_SITE_NAME') }}</h1>
    <HeroSlider />
    <TopProducts />
    <StepsSection
      v-if="stepsSection"
      :eyebrow="stepsSection.eyebrow"
      :heading="stepsSection.heading"
      :steps="stepsSection.steps"
    />
    <InstagramSection
      v-if="instagramSection"
      :heading="instagramSection.heading"
      :link-label="instagramSection.link_label"
      :profile-url="instagramProfileUrl"
      :tiles="instagramSection.tiles"
    />
  </PageLayout>
</template>
