<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconHeart from '~icons/lucide/heart'
import { useLocalePath } from '../locale'
import { useWishlist } from '../stores/wishlist'

const { t } = useI18n()
const localePath = useLocalePath()
const wishlist = useWishlist()

const label = computed(() => (wishlist.count ? `${t('SAVED_ITEMS')} (${wishlist.count})` : t('SAVED_ITEMS')))
</script>

<template>
  <RouterLink :to="localePath('/saved')" class="wishlist-link" :aria-label="label" :title="t('SAVED_ITEMS')">
    <IconHeart class="size-6" aria-hidden="true" />
    <span v-if="wishlist.count" class="wishlist-count" aria-hidden="true">{{ wishlist.count }}</span>
  </RouterLink>
</template>

<style>
.wishlist-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-bottom: 1px solid transparent;
  color: var(--color-ink-soft);
  transition:
    color 0.2s ease,
    border-color 0.2s ease;
}
.wishlist-link:hover {
  color: var(--color-ink);
}
.wishlist-link.router-link-active {
  color: var(--color-ink);
  border-bottom-color: var(--color-accent);
}
.wishlist-count {
  position: absolute;
  top: 6px;
  right: 3px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  box-sizing: border-box;
  border-radius: 9px;
  background: var(--color-ink);
  color: #fff;
  font-size: 0.65rem;
  font-weight: 700;
  line-height: 18px;
  text-align: center;
}
</style>
