<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconHeart from '~icons/lucide/heart'
import IconShare from '~icons/lucide/share-2'
import { useNotifier } from '../stores/notifier'
import { useWishlist } from '../stores/wishlist'

const props = defineProps<{ id: string; slug: string; collectionSlug: string; name: string }>()

const { t } = useI18n()
const wishlist = useWishlist()
const notifier = useNotifier()

const saved = computed(() => wishlist.has(props.id))

function toggleSaved() {
  wishlist.toggle({ id: props.id, collection: props.collectionSlug, slug: props.slug })
}

// The page address without the query and the hash, in the language the visitor is reading.
const pageUrl = () => `${window.location.origin}${window.location.pathname}`

async function copyLink(url: string) {
  try {
    await navigator.clipboard.writeText(url)
    notifier.success(t('LINK_COPIED'))
  } catch {
    notifier.error(t('SHARE_FAILED'))
  }
}

// The share sheet of the device where there is one, a copied link everywhere else.
async function share() {
  const url = pageUrl()
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: props.name, url })
      return
    } catch (error) {
      // the visitor closed the sheet
      if (error instanceof DOMException && error.name === 'AbortError') return
    }
  }
  await copyLink(url)
}
</script>

<template>
  <div class="product-actions">
    <button type="button" class="product-action save" :aria-pressed="saved" data-testid="save" @click="toggleSaved">
      <IconHeart class="size-4" :class="{ 'heart-saved': saved }" aria-hidden="true" />
      {{ saved ? t('SAVED') : t('SAVE') }}
    </button>
    <button type="button" class="product-action share" data-testid="share" @click="share">
      <IconShare class="size-4" aria-hidden="true" />
      {{ t('SHARE') }}
    </button>
  </div>
</template>

<style>
.product-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 32px;
  margin-top: 20px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
}
.product-action {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  color: var(--color-ink-soft);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: color 0.2s ease;
}
.product-action:hover,
.product-action[aria-pressed='true'] {
  color: var(--color-ink);
}
</style>
