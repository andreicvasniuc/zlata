<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { analyticsConfigured, openConsentSettings } from '../analytics'
import { useLocalePath } from '../locale'
import SocialLinks from './SocialLinks.vue'

const { t } = useI18n()
const localePath = useLocalePath()
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer id="fh5co-footer">
    <div class="site-container footer-inner">
      <p class="footer-brand">{{ t('LONG_SITE_NAME') }}</p>
      <SocialLinks />
      <ul class="footer-legal">
        <li>
          <RouterLink :to="localePath('/privacy')">{{ t('PRIVACY_POLICY') }}</RouterLink>
        </li>
        <li v-if="analyticsConfigured">
          <button type="button" data-testid="cookie-settings" @click="openConsentSettings">
            {{ t('COOKIE_SETTINGS') }}
          </button>
        </li>
      </ul>
      <p class="footer-copy">&copy; {{ currentYear }} Zlata</p>
    </div>
  </footer>
</template>

<style>
#fh5co-footer {
  background: var(--color-surface-alt);
  border-top: 1px solid var(--color-border);
  padding: 48px 0 40px;
}
.footer-inner {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  text-align: center;
}
.footer-brand {
  margin: 0;
  font-family: var(--site-serif);
  font-size: 1.75rem;
  letter-spacing: 0.04em;
}
.footer-copy {
  margin: 0;
  font-size: 0.8rem;
  color: var(--color-ink-soft);
}
.footer-legal {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 24px;
  font-size: 0.8rem;
  color: var(--color-ink-soft);
}
.footer-legal a,
.footer-legal button {
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}
.footer-legal a:hover,
.footer-legal button:hover {
  color: var(--color-ink);
}
</style>
