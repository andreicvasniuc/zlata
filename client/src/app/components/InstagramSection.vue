<script setup lang="ts">
import { computed, useId } from 'vue'
import { useI18n } from 'vue-i18n'
import type { InstagramSectionTile } from '@shared/types'
import IconInstagram from '~icons/simple-icons/instagram'

const MAX_TILES = 6

// Only renders what it is given; the page that uses it loads the data and the profile URL.
const props = defineProps<{
  heading?: string | null
  linkLabel?: string | null
  profileUrl?: string | null
  tiles: InstagramSectionTile[]
}>()

const { t } = useI18n()
const headingId = useId()
const filled = (text?: string | null) => (text?.trim() ? text.trim() : undefined)

// the links come from the admin: only http(s) addresses are used
const webUrl = (value?: string | null) => {
  const text = filled(value)
  if (!text) return undefined
  try {
    const url = new URL(text)
    return url.protocol === 'https:' || url.protocol === 'http:' ? text : undefined
  } catch {
    return undefined
  }
}

const profile = computed(() => webUrl(props.profileUrl))

// "@name" from the first part of the profile address (instagram.com/name/)
const handle = computed(() => {
  if (!profile.value) return undefined
  const name = new URL(profile.value).pathname.split('/').find(Boolean)?.replace(/^@/, '')
  return name ? `@${decodeURIComponent(name)}` : undefined
})

// A tile without an image is left out. A tile opens its post, else the profile, else it is not a link.
const visibleTiles = computed(() =>
  props.tiles
    .flatMap((tile) => {
      const image = webUrl(tile.image_url)
      return image ? [{ id: tile.id, image, href: webUrl(tile.post_url) ?? profile.value, alt: filled(tile.alt) }] : []
    })
    .slice(0, MAX_TILES),
)
const heading = computed(() => filled(props.heading))
const linkLabel = computed(() => filled(props.linkLabel))
</script>

<template>
  <section
    v-if="visibleTiles.length"
    class="instagram-section"
    :aria-labelledby="heading ? headingId : undefined"
    data-testid="instagram-section"
  >
    <div class="site-container">
      <header v-if="handle || heading || (profile && linkLabel)" class="instagram-head">
        <div>
          <p v-if="handle" class="eyebrow">{{ handle }}</p>
          <h2 v-if="heading" :id="headingId">{{ heading }}</h2>
        </div>
        <a
          v-if="profile && linkLabel"
          :href="profile"
          class="text-link"
          target="_blank"
          rel="noopener noreferrer"
          data-testid="instagram-profile-link"
        >
          {{ linkLabel }} ↗
        </a>
      </header>

      <ul class="instagram-grid">
        <li v-for="(tile, index) in visibleTiles" :key="tile.id" data-testid="instagram-tile">
          <component
            :is="tile.href ? 'a' : 'span'"
            class="instagram-tile"
            :href="tile.href"
            :target="tile.href ? '_blank' : undefined"
            :rel="tile.href ? 'noopener noreferrer' : undefined"
          >
            <img :src="tile.image" :alt="tile.alt ?? t('INSTAGRAM_POST', { n: index + 1 })" loading="lazy" />
            <span v-if="tile.href" class="instagram-overlay" aria-hidden="true">
              <IconInstagram class="instagram-glyph" />
            </span>
          </component>
        </li>
      </ul>
    </div>
  </section>
</template>

<style>
.instagram-section {
  padding: 72px 0 80px;
  border-top: 1px solid var(--color-border);
}
.instagram-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 24px;
  margin-bottom: 36px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--color-border);
}
.instagram-head h2 {
  margin: 0;
}
.instagram-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.instagram-tile {
  position: relative;
  display: block;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: var(--color-surface-alt);
}
.instagram-tile img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.instagram-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgb(28 25 23 / 0.45);
  color: #fff;
  opacity: 0;
}
.instagram-glyph {
  width: 28px;
  height: 28px;
}
.instagram-tile:hover .instagram-overlay,
.instagram-tile:focus-visible .instagram-overlay {
  opacity: 1;
}
@media (prefers-reduced-motion: no-preference) {
  .instagram-tile img,
  .instagram-overlay {
    transition:
      transform 0.4s ease,
      opacity 0.25s ease;
  }
  .instagram-tile:hover img,
  .instagram-tile:focus-visible img {
    transform: scale(1.05);
  }
}
@media (min-width: 640px) {
  .instagram-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (min-width: 1024px) {
  .instagram-grid {
    grid-template-columns: repeat(6, 1fr);
  }
}
</style>
