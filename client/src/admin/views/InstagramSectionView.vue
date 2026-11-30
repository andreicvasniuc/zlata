<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import InputText from 'primevue/inputtext'
import { currentLocale } from '@shared/api'
import { instagramSectionApi } from '@shared/api/resources/instagramSection'
import type { InstagramSection, Id } from '@shared/types'
import IconArrowDown from '~icons/lucide/arrow-down'
import IconArrowUp from '~icons/lucide/arrow-up'
import IconTrash from '~icons/lucide/trash-2'
import FormRow from '../components/FormRow.vue'
import PageHeading from '../components/PageHeading.vue'
import { useBusy } from '../composables/useBusy'
import { useConfirm } from '../composables/useConfirm'
import { useNotify } from '../composables/useNotify'

// `key` identifies a card while it is edited, moved or removed; `id` exists once the tile is saved
interface TileForm {
  key: number
  id?: Id
  image_url: string
  post_url: string
  alt: string
}

const { t } = useI18n()
const notify = useNotify()
const confirm = useConfirm()
const { busy, run } = useBusy()

const form = reactive({ published: false, heading: '', link_label: '', tiles: [] as TileForm[] })
let nextKey = 0
// the texts are kept per language, so the form follows the language chosen in the header
let generation = 0

// the same rule as the server's: an empty address is fine, a filled one must be http(s) (no `javascript:` links)
const WEB_URL = /^https?:\/\/\S+$/i
const isValidUrl = (value: string) => !value.trim() || WEB_URL.test(value.trim())
const invalidTiles = computed(() =>
  form.tiles.some((tile) => !isValidUrl(tile.image_url) || !isValidUrl(tile.post_url)),
)

function fill(section: InstagramSection) {
  form.published = !!section.published
  form.heading = section.heading ?? ''
  form.link_label = section.link_label ?? ''
  form.tiles = (section.tiles ?? []).map((tile) => ({
    key: nextKey++,
    id: tile.id,
    image_url: tile.image_url ?? '',
    post_url: tile.post_url ?? '',
    alt: tile.alt ?? '',
  }))
}

async function load() {
  const current = ++generation
  const section = await run(() => instagramSectionApi.get())
  if (!section || current !== generation) return
  fill(section)
}

async function save() {
  if (invalidTiles.value) return
  const saved = await run(() =>
    instagramSectionApi.update({
      published: form.published,
      heading: form.heading,
      link_label: form.link_label,
      tiles: form.tiles.map(({ id, image_url, post_url, alt }) => ({
        id,
        image_url: image_url.trim(),
        post_url: post_url.trim(),
        alt,
      })),
    }),
  )
  if (!saved) return
  // the saved tiles now have ids
  fill(saved)
  notify.instagramSectionSaved()
}

const addTile = () => form.tiles.push({ key: nextKey++, image_url: '', post_url: '', alt: '' })

function move(index: number, by: -1 | 1) {
  const target = index + by
  if (target < 0 || target >= form.tiles.length) return
  const [tile] = form.tiles.splice(index, 1)
  form.tiles.splice(target, 0, tile!)
}

const remove = (index: number) => confirm('DELETE_TILE_MESSAGE', () => void form.tiles.splice(index, 1))

watch(currentLocale, load, { immediate: true })
</script>

<template>
  <PageHeading title="INSTAGRAM_SECTION" />
  <div class="mb-6 max-w-2xl" data-testid="instagram-section-hint">
    <p>{{ t('INSTAGRAM_SECTION_HINT') }}</p>
    <p>{{ t('INSTAGRAM_SECTION_IMAGE_HINT') }}</p>
    <p>{{ t('INSTAGRAM_SECTION_LANGUAGES_HINT') }}</p>
  </div>
  <form class="max-w-2xl" data-testid="instagram-section-form" @submit.prevent="save">
    <FormRow :label="t('PUBLISHED')" for="ig-published">
      <Checkbox v-model="form.published" input-id="ig-published" binary />
    </FormRow>
    <FormRow :label="t('HEADING')" for="ig-heading">
      <InputText id="ig-heading" v-model="form.heading" class="w-full" :placeholder="t('ENTER')" />
    </FormRow>
    <FormRow :label="t('LINK_LABEL')" for="ig-link-label">
      <InputText id="ig-link-label" v-model="form.link_label" class="w-full" :placeholder="t('ENTER')" />
    </FormRow>

    <ol class="mb-4 list-none p-0">
      <li
        v-for="(tile, index) in form.tiles"
        :key="tile.key"
        class="mb-4 rounded border border-border p-4"
        data-testid="tile-card"
      >
        <div class="mb-3 flex items-center gap-2">
          <h2 class="mr-auto text-lg">{{ t('TILE') }} {{ index + 1 }}</h2>
          <button
            type="button"
            class="cursor-pointer disabled:cursor-default disabled:opacity-30"
            :title="t('MOVE_UP')"
            :aria-label="t('MOVE_UP')"
            :disabled="index === 0"
            data-testid="tile-up"
            @click="move(index, -1)"
          >
            <IconArrowUp class="size-5" />
          </button>
          <button
            type="button"
            class="cursor-pointer disabled:cursor-default disabled:opacity-30"
            :title="t('MOVE_DOWN')"
            :aria-label="t('MOVE_DOWN')"
            :disabled="index === form.tiles.length - 1"
            data-testid="tile-down"
            @click="move(index, 1)"
          >
            <IconArrowDown class="size-5" />
          </button>
          <button
            type="button"
            class="cursor-pointer"
            :title="t('DELETE')"
            :aria-label="t('DELETE')"
            data-testid="tile-remove"
            @click="remove(index)"
          >
            <IconTrash class="size-5" />
          </button>
        </div>
        <FormRow :label="t('IMAGE_URL')" :for="`ig-tile-${tile.key}-image`">
          <InputText
            :id="`ig-tile-${tile.key}-image`"
            v-model="tile.image_url"
            class="w-full"
            :placeholder="t('ENTER')"
            :invalid="!isValidUrl(tile.image_url)"
            data-testid="tile-image-url"
          />
          <p v-if="!isValidUrl(tile.image_url)" class="mt-1 mb-0 text-sm text-danger" data-testid="tile-url-error">
            {{ t('INVALID_WEB_URL') }}
          </p>
          <img
            v-else-if="tile.image_url.trim()"
            :src="tile.image_url.trim()"
            alt=""
            class="mt-2 size-24 border border-border object-cover p-1"
            data-testid="tile-preview"
          />
        </FormRow>
        <FormRow :label="t('POST_URL')" :for="`ig-tile-${tile.key}-post`">
          <InputText
            :id="`ig-tile-${tile.key}-post`"
            v-model="tile.post_url"
            class="w-full"
            :placeholder="t('ENTER')"
            :invalid="!isValidUrl(tile.post_url)"
            data-testid="tile-post-url"
          />
          <p v-if="!isValidUrl(tile.post_url)" class="mt-1 mb-0 text-sm text-danger" data-testid="tile-url-error">
            {{ t('INVALID_WEB_URL') }}
          </p>
        </FormRow>
        <FormRow :label="t('ALT_TEXT')" :for="`ig-tile-${tile.key}-alt`">
          <InputText
            :id="`ig-tile-${tile.key}-alt`"
            v-model="tile.alt"
            class="w-full"
            :placeholder="t('ENTER')"
            data-testid="tile-alt"
          />
        </FormRow>
      </li>
    </ol>

    <Button
      type="button"
      :label="t('ADD_TILE')"
      severity="secondary"
      outlined
      data-testid="add-tile"
      @click="addTile"
    />
    <div class="mt-6">
      <Button
        type="submit"
        :label="t('SAVE')"
        :loading="busy"
        :disabled="invalidTiles"
        data-testid="instagram-section-save"
      />
    </div>
  </form>
</template>
