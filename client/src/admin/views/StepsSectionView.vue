<script setup lang="ts">
import { reactive, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import Button from 'primevue/button'
import Checkbox from 'primevue/checkbox'
import InputText from 'primevue/inputtext'
import Textarea from 'primevue/textarea'
import { currentLocale } from '@shared/api'
import { stepsSectionApi } from '@shared/api/resources/stepsSection'
import type { StepsSection, Id } from '@shared/types'
import IconArrowDown from '~icons/lucide/arrow-down'
import IconArrowUp from '~icons/lucide/arrow-up'
import IconTrash from '~icons/lucide/trash-2'
import FormRow from '../components/FormRow.vue'
import PageHeading from '../components/PageHeading.vue'
import { useBusy } from '../composables/useBusy'
import { useConfirm } from '../composables/useConfirm'
import { useNotify } from '../composables/useNotify'

// `key` identifies a card while it is edited, moved or removed; `id` exists once the step is saved
interface StepForm {
  key: number
  id?: Id
  title: string
  text: string
}

const { t } = useI18n()
const notify = useNotify()
const confirm = useConfirm()
const { busy, run } = useBusy()

const form = reactive({ published: false, eyebrow: '', heading: '', steps: [] as StepForm[] })
let nextKey = 0
// the texts are kept per language, so the form follows the language chosen in the header
let generation = 0

function fill(section: StepsSection) {
  form.published = !!section.published
  form.eyebrow = section.eyebrow ?? ''
  form.heading = section.heading ?? ''
  form.steps = (section.steps ?? []).map((step) => ({
    key: nextKey++,
    id: step.id,
    title: step.title ?? '',
    text: step.text ?? '',
  }))
}

async function load() {
  const current = ++generation
  const section = await run(() => stepsSectionApi.get())
  if (!section || current !== generation) return
  fill(section)
}

async function save() {
  const saved = await run(() =>
    stepsSectionApi.update({
      published: form.published,
      eyebrow: form.eyebrow,
      heading: form.heading,
      steps: form.steps.map(({ id, title, text }) => ({ id, title, text })),
    }),
  )
  if (!saved) return
  // the saved steps now have ids
  fill(saved)
  notify.stepsSectionSaved()
}

const addStep = () => form.steps.push({ key: nextKey++, title: '', text: '' })

function move(index: number, by: -1 | 1) {
  const target = index + by
  if (target < 0 || target >= form.steps.length) return
  const [step] = form.steps.splice(index, 1)
  form.steps.splice(target, 0, step!)
}

const remove = (index: number) => confirm('DELETE_STEP_MESSAGE', () => void form.steps.splice(index, 1))

watch(currentLocale, load, { immediate: true })
</script>

<template>
  <PageHeading title="STEPS_SECTION" />
  <p class="mb-6 max-w-2xl" data-testid="steps-section-hint">{{ t('STEPS_SECTION_HINT') }}</p>
  <form class="max-w-2xl" data-testid="steps-section-form" @submit.prevent="save">
    <FormRow :label="t('PUBLISHED')" for="ss-published">
      <Checkbox v-model="form.published" input-id="ss-published" binary />
    </FormRow>
    <FormRow :label="t('EYEBROW')" for="ss-eyebrow">
      <InputText id="ss-eyebrow" v-model="form.eyebrow" class="w-full" :placeholder="t('ENTER')" />
    </FormRow>
    <FormRow :label="t('HEADING')" for="ss-heading">
      <InputText id="ss-heading" v-model="form.heading" class="w-full" :placeholder="t('ENTER')" />
    </FormRow>

    <ol class="mb-4 list-none p-0">
      <li
        v-for="(step, index) in form.steps"
        :key="step.key"
        class="mb-4 rounded border border-border p-4"
        data-testid="step-card"
      >
        <div class="mb-3 flex items-center gap-2">
          <h2 class="mr-auto text-lg">{{ t('STEP') }} {{ index + 1 }}</h2>
          <button
            type="button"
            class="cursor-pointer disabled:cursor-default disabled:opacity-30"
            :title="t('MOVE_UP')"
            :aria-label="t('MOVE_UP')"
            :disabled="index === 0"
            data-testid="step-up"
            @click="move(index, -1)"
          >
            <IconArrowUp class="size-5" />
          </button>
          <button
            type="button"
            class="cursor-pointer disabled:cursor-default disabled:opacity-30"
            :title="t('MOVE_DOWN')"
            :aria-label="t('MOVE_DOWN')"
            :disabled="index === form.steps.length - 1"
            data-testid="step-down"
            @click="move(index, 1)"
          >
            <IconArrowDown class="size-5" />
          </button>
          <button
            type="button"
            class="cursor-pointer"
            :title="t('DELETE')"
            :aria-label="t('DELETE')"
            data-testid="step-remove"
            @click="remove(index)"
          >
            <IconTrash class="size-5" />
          </button>
        </div>
        <FormRow :label="t('TITLE')" :for="`ss-step-${step.key}-title`">
          <InputText
            :id="`ss-step-${step.key}-title`"
            v-model="step.title"
            class="w-full"
            :placeholder="t('ENTER')"
            data-testid="step-title"
          />
        </FormRow>
        <FormRow :label="t('STEP_TEXT')" :for="`ss-step-${step.key}-text`">
          <Textarea
            :id="`ss-step-${step.key}-text`"
            v-model="step.text"
            rows="3"
            class="w-full"
            :placeholder="t('ENTER')"
            data-testid="step-text"
          />
        </FormRow>
      </li>
    </ol>

    <Button
      type="button"
      :label="t('ADD_STEP')"
      severity="secondary"
      outlined
      data-testid="add-step"
      @click="addStep"
    />
    <div class="mt-6">
      <Button type="submit" :label="t('SAVE')" :loading="busy" data-testid="steps-section-save" />
    </div>
  </form>
</template>
