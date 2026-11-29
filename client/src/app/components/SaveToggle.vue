<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconHeart from '~icons/lucide/heart'
import { useWishlist, type SavedItem } from '../stores/wishlist'

// The heart on a product card: saves the product, or takes it off the list again.
const props = defineProps<{ item: SavedItem; name: string }>()

const { t } = useI18n()
const wishlist = useWishlist()

const saved = computed(() => wishlist.has(props.item.id))
const label = computed(() => `${t(saved.value ? 'REMOVE_SAVED' : 'SAVE')}: ${props.name}`)
</script>

<template>
  <button
    type="button"
    class="save-toggle"
    :aria-pressed="saved"
    :aria-label="label"
    :title="t(saved ? 'REMOVE_SAVED' : 'SAVE')"
    data-testid="save-toggle"
    @click="wishlist.toggle(item)"
  >
    <IconHeart class="size-5" :class="{ 'heart-saved': saved }" aria-hidden="true" />
  </button>
</template>

<style>
/* over the top right corner of the photo; saved items and touch screens keep it visible, pointer screens reveal unsaved ones on hover */
.save-toggle {
  position: absolute;
  top: 12px;
  right: 12px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  border: 1px solid var(--color-border);
  border-radius: 50%;
  background: rgb(255 255 255 / 0.94);
  backdrop-filter: blur(6px);
  box-shadow: 0 2px 8px rgb(28 25 23 / 0.08);
  color: var(--color-ink-soft);
  cursor: pointer;
  transition:
    opacity 0.2s ease,
    background-color 0.2s ease,
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.2s ease;
}
.save-toggle:hover {
  background: #fff;
  border-color: var(--color-ink);
  color: var(--color-ink);
  transform: scale(1.05);
}

@media (hover: hover) and (pointer: fine) {
  .save-toggle[aria-pressed='false'] {
    opacity: 0;
  }
  .portfolio-item:hover .save-toggle,
  .portfolio-item:focus-within .save-toggle {
    opacity: 1;
  }
}
</style>
