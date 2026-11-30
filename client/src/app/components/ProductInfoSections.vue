<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ProductInfo } from '@shared/types'

// `texts` are the ones of the product, `defaults` the site-wide ones.
const props = defineProps<{ texts: Pick<ProductInfo, 'details_text'>; defaults?: ProductInfo }>()

const { t } = useI18n()

const filled = (text?: string | null) => (text?.trim() ? text : undefined)

// "Details & Fabric": the text of the product, otherwise the site-wide default.
// "Delivery & Payment": the site-wide text only. A section without a text is left out.
const sections = computed(() =>
  [
    {
      field: 'details_text',
      title: 'DETAILS_FABRIC',
      text: filled(props.texts.details_text) ?? filled(props.defaults?.details_text),
    },
    { field: 'delivery_text', title: 'DELIVERY_PAYMENT', text: filled(props.defaults?.delivery_text) },
  ].flatMap(({ field, title, text }) => (text ? [{ field, title, text }] : [])),
)
</script>

<template>
  <div v-if="sections.length" class="info-sections" data-testid="info-sections">
    <details v-for="section in sections" :key="section.field" class="info-section" :data-testid="section.field">
      <summary>
        <span>{{ t(section.title) }}</span>
        <span class="info-indicator" aria-hidden="true" />
      </summary>
      <p class="info-text">{{ section.text }}</p>
    </details>
  </div>
</template>

<style>
.info-sections {
  margin-top: 12px;
  margin-bottom: -12px;
  border-top: 1px solid var(--color-border);
}
.info-section + .info-section {
  border-top: 1px solid var(--color-border);
}
.info-section summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 52px;
  color: var(--color-ink);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  list-style: none;
  transition: color 0.2s ease;
}
.info-section summary:hover {
  color: var(--color-accent-hover);
}
.info-section summary::-webkit-details-marker {
  display: none;
}
/* "+" while the section is closed, "−" while it is open */
.info-indicator {
  color: var(--color-ink-soft);
  transition: color 0.2s ease;
}
.info-section summary:hover .info-indicator {
  color: var(--color-accent-hover);
}
.info-indicator::before {
  content: '+';
  font-size: 1.25rem;
  font-weight: 400;
  letter-spacing: 0;
}
.info-section[open] .info-indicator::before {
  content: '\2212';
}
.info-text {
  margin: -4px 0 18px;
  color: var(--color-ink-soft);
  font-size: 0.92rem;
  line-height: 1.65;
  white-space: pre-line;
}
</style>
