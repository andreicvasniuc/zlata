<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { analyticsConfigured, openConsentSettings } from '../analytics'
import PageLayout from '../components/PageLayout.vue'
import { usePageTitle } from '../composables/usePageTitle'

const SECTIONS = [1, 2, 3, 4, 5, 6, 7, 8]
// passed as a parameter: a literal "@" is vue-i18n's linked-message syntax and breaks the message
const PRIVACY_EMAIL = 'zlataweddingfashion@gmail.com'

const { t } = useI18n()
const title = computed(() => t('PRIVACY_POLICY'))
usePageTitle(title)
</script>

<template>
  <PageLayout :heading="title" :breadcrumb="[{ name: title }]" :lead="t('PRIVACY_LEAD')">
    <div class="privacy-page">
      <section v-for="n in SECTIONS" :key="n">
        <h2>{{ t(`PRIVACY_S${n}_TITLE`) }}</h2>
        <p v-for="(paragraph, index) in t(`PRIVACY_S${n}_BODY`, { email: PRIVACY_EMAIL }).split('\n')" :key="index">{{ paragraph }}</p>
      </section>

      <button
        v-if="analyticsConfigured"
        type="button"
        class="btn btn-outline"
        data-testid="change-consent"
        @click="openConsentSettings"
      >
        {{ t('PRIVACY_CHANGE_CHOICE') }}
      </button>
    </div>
  </PageLayout>
</template>

<style>
.privacy-page {
  max-width: 46rem;
  margin: 0 auto;
  padding-bottom: 48px;
}
.privacy-page h2 {
  margin: 32px 0 8px;
  font-size: 1.5rem;
}
.privacy-page p {
  margin: 0 0 12px;
}
.privacy-page .btn {
  margin-top: 32px;
}
</style>
