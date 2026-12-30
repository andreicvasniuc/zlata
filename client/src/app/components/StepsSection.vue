<script setup lang="ts">
import { computed, useId } from 'vue'
import type { StepsSectionStep } from '@shared/types'

const MAX_COLUMNS = 4

// Only renders what it is given; the page that uses it loads the data.
const props = defineProps<{
  eyebrow?: string | null
  heading?: string | null
  steps: StepsSectionStep[]
}>()

const headingId = useId()
const filled = (text?: string | null) => (text?.trim() ? text : undefined)

// A step without a title is left out, and the numbers count the steps that are shown.
const visibleSteps = computed(() =>
  props.steps.flatMap(({ id, title, text }) => (filled(title) ? [{ id, title, text: filled(text) }] : [])),
)
const eyebrow = computed(() => filled(props.eyebrow))
const heading = computed(() => filled(props.heading))

const number = (index: number) => String(index + 1).padStart(2, '0')
</script>

<template>
  <section
    v-if="visibleSteps.length"
    class="steps-section"
    :aria-labelledby="heading ? headingId : undefined"
    data-testid="steps-section"
  >
    <div class="site-container">
      <header v-if="eyebrow || heading" class="steps-head">
        <p v-if="eyebrow" class="eyebrow">{{ eyebrow }}</p>
        <h2 v-if="heading" :id="headingId">{{ heading }}</h2>
      </header>

      <ol class="steps-list" :style="{ '--steps-columns': Math.min(visibleSteps.length, MAX_COLUMNS) }">
        <li v-for="(step, index) in visibleSteps" :key="step.id" class="steps-item" data-testid="steps-item">
          <span class="steps-number" aria-hidden="true">{{ number(index) }}</span>
          <h3 class="steps-title">{{ step.title }}</h3>
          <p v-if="step.text" class="steps-text">{{ step.text }}</p>
        </li>
      </ol>
    </div>
  </section>
</template>

<style>
.steps-section {
  padding: 72px 0 80px;
  background: var(--color-surface-alt);
  border-top: 1px solid var(--color-border);
}
.steps-head {
  margin-bottom: 48px;
}
.steps-head h2 {
  margin: 0;
}
.steps-list {
  display: grid;
  grid-template-columns: 1fr;
  gap: 40px 32px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.steps-number {
  display: block;
  margin-bottom: 16px;
  font-family: var(--site-serif);
  font-size: 2.75rem;
  font-weight: 500;
  font-variant-numeric: oldstyle-nums;
  line-height: 1;
  color: var(--color-accent);
}
.steps-title {
  margin: 0 0 8px;
  font-family: var(--site-sans);
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.4;
}
.steps-text {
  max-width: 32ch;
  margin: 0;
  color: var(--color-ink-soft);
  font-size: 0.92rem;
  line-height: 1.65;
  white-space: pre-line;
}
@media (min-width: 640px) {
  .steps-list {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (min-width: 768px) {
  .steps-list {
    grid-template-columns: repeat(var(--steps-columns, 4), 1fr);
  }
}
</style>
