<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { bannerVisible, setConsent } from '../analytics'
import { useLocalePath } from '../locale'

const { t } = useI18n()
const localePath = useLocalePath()
</script>

<template>
  <section
    v-if="bannerVisible"
    class="consent-banner"
    role="region"
    :aria-label="t('CONSENT_ARIA')"
    data-testid="consent-banner"
  >
    <p class="consent-text">
      {{ t('CONSENT_TEXT') }}
      <RouterLink :to="localePath('/privacy')" class="consent-link">{{ t('PRIVACY_POLICY') }}</RouterLink>
    </p>
    <div class="consent-actions">
      <button type="button" class="btn btn-outline" data-testid="consent-decline" @click="setConsent('denied')">
        {{ t('CONSENT_DECLINE') }}
      </button>
      <button type="button" class="btn btn-outline" data-testid="consent-accept" @click="setConsent('granted')">
        {{ t('CONSENT_ACCEPT') }}
      </button>
    </div>
  </section>
</template>

<style>
.consent-banner {
  position: fixed;
  inset: auto 0 0;
  z-index: 60;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 24px;
  padding: 16px var(--site-gutter);
  background: #fff;
  border-top: 1px solid var(--color-border);
  box-shadow: 0 -4px 20px -2px rgb(28 25 23 / 0.08);
}
.consent-text {
  max-width: 52rem;
  margin: 0;
  font-size: 0.9rem;
}
.consent-link {
  text-decoration: underline;
  text-underline-offset: 3px;
}
.consent-actions {
  display: flex;
  gap: 12px;
}
</style>
