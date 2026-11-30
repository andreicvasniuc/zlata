<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { stepsSectionApi } from '@shared/api/resources/public'
import HeroSlider from '../components/HeroSlider.vue'
import PageLayout from '../components/PageLayout.vue'
import StepsSection from '../components/StepsSection.vue'
import TopProducts from '../components/TopProducts.vue'
import { useLoader } from '../composables/useLoader'
import { usePageTitle } from '../composables/usePageTitle'

const { t } = useI18n()
usePageTitle()

// Nothing is shown while it loads, when the section is unpublished (`null`) or when the request fails: the home page
// goes on without it.
const { data: stepsSection } = useLoader(async () => (await stepsSectionApi.get()).steps_section ?? undefined)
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
  </PageLayout>
</template>
