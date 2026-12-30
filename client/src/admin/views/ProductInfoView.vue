<script setup lang="ts">
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Textarea from 'primevue/textarea'
import { currentLocale } from '@shared/api'
import { productInfoApi } from '@shared/api/resources/productInfo'
import FormRow from '../components/FormRow.vue'
import PageHeading from '../components/PageHeading.vue'
import { useBusy } from '../composables/useBusy'
import { useNotify } from '../composables/useNotify'

const SECTIONS = [
  { field: 'details_text', label: 'DEFAULT_DETAILS_FABRIC' },
  { field: 'delivery_text', label: 'DELIVERY_PAYMENT' },
] as const

const { t } = useI18n()
const notify = useNotify()
const { busy, run } = useBusy()

const form = reactive({ details_text: '', delivery_text: '' })
// the texts are kept per language, so the form follows the language chosen in the header
let generation = 0

async function load() {
  const current = ++generation
  const info = await run(() => productInfoApi.get())
  if (!info || current !== generation) return
  for (const { field } of SECTIONS) form[field] = info[field] ?? ''
}

async function save() {
  const saved = await run(() => productInfoApi.update({ ...form }))
  if (saved) notify.productInfoSaved()
}

watch(currentLocale, load, { immediate: true })
</script>

<template>
  <PageHeading title="PRODUCT_INFO" />
  <p class="mb-6 max-w-2xl" data-testid="product-info-hint">{{ t('PRODUCT_INFO_HINT') }}</p>
  <form class="max-w-2xl" data-testid="product-info-form" @submit.prevent="save">
    <FormRow v-for="section in SECTIONS" :key="section.field" :label="t(section.label)" :for="`info-${section.field}`">
      <Textarea
        :id="`info-${section.field}`"
        v-model="form[section.field]"
        rows="5"
        class="w-full"
        :placeholder="t('ENTER')"
      />
    </FormRow>
    <div class="mt-6 grid grid-cols-[8rem_1fr] gap-3">
      <div />
      <div>
        <Button type="submit" :label="t('SAVE')" :loading="busy" data-testid="product-info-save" />
      </div>
    </div>
  </form>
</template>
