<script setup lang="ts">
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Textarea from 'primevue/textarea'
import { currentLocale } from '@shared/api'
import { savedPageApi } from '@shared/api/resources/savedPage'
import FormRow from '../components/FormRow.vue'
import PageHeading from '../components/PageHeading.vue'
import { useBusy } from '../composables/useBusy'
import { useNotify } from '../composables/useNotify'

const { t } = useI18n()
const notify = useNotify()
const { busy, run } = useBusy()

const form = reactive({ intro: '' })
// the text is kept per language, so the form follows the language chosen in the header
let generation = 0

async function load() {
  const current = ++generation
  const page = await run(() => savedPageApi.get())
  if (!page || current !== generation) return
  form.intro = page.intro ?? ''
}

async function save() {
  const saved = await run(() => savedPageApi.update({ ...form }))
  if (saved) notify.savedPageSaved()
}

watch(currentLocale, load, { immediate: true })
</script>

<template>
  <PageHeading title="SAVED_PAGE" />
  <p class="mb-6 max-w-2xl" data-testid="saved-page-hint">{{ t('SAVED_PAGE_HINT') }}</p>
  <form class="max-w-2xl" data-testid="saved-page-form" @submit.prevent="save">
    <FormRow :label="t('SAVED_PAGE_INTRO')" for="saved-page-intro">
      <Textarea id="saved-page-intro" v-model="form.intro" rows="4" class="w-full" :placeholder="t('ENTER')" />
    </FormRow>
    <div class="mt-6 grid grid-cols-[8rem_1fr] gap-3">
      <div />
      <div>
        <Button type="submit" :label="t('SAVE')" :loading="busy" data-testid="saved-page-save" />
      </div>
    </div>
  </form>
</template>
