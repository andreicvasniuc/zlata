<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { socialNetworkingsApi } from '@shared/api/resources/public'
import { iconForClass } from '../icons'
import { networkLabel, trackEvent } from '../analytics'
import { useLoader } from '../composables/useLoader'

const { t } = useI18n()
const { data } = useLoader(async () => (await socialNetworkingsApi.list()).social_networkings ?? [])
</script>

<template>
  <ul v-if="data?.length" class="fh5co-social-icons" :aria-label="t('SOCIAL_NETWORKS')">
    <li v-for="socialNetworking in data" :key="socialNetworking.id">
      <a
        :href="socialNetworking.url"
        :title="socialNetworking.name"
        :aria-label="socialNetworking.name"
        target="_blank"
        rel="noopener noreferrer"
        @click="trackEvent('social_click', { network: networkLabel(socialNetworking), placement: 'footer' })"
      >
        <component :is="iconForClass(socialNetworking.css_class)" class="size-5" aria-hidden="true" />
      </a>
    </li>
  </ul>
</template>

<style>
.fh5co-social-icons {
  display: flex;
  gap: 12px;
}
.fh5co-social-icons a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  transition:
    border-color 0.2s ease,
    color 0.2s ease;
}
.fh5co-social-icons a:hover {
  border-color: var(--color-accent);
  color: var(--color-accent-hover);
}
</style>
