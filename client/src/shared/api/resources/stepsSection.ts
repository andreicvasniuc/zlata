import type { StepsSection, Id } from '../../types'
import { adminApi } from '../index'

// a step without an id is a new one
export interface StepsSectionStepInput {
  id?: Id
  title: string
  text: string
}

export interface StepsSectionInput {
  eyebrow: string
  heading: string
  published: boolean
  steps: StepsSectionStepInput[]
}

// The steps section of the home page ("How it works"), edited and saved as a whole. The texts are in the current locale, the
// steps, their order and `published` are shared by all locales.
export const stepsSectionApi = {
  get: () => adminApi.get<StepsSection>('/steps_section'),
  update: (steps_section: StepsSectionInput) => adminApi.patch<StepsSection>('/steps_section', { steps_section }),
}
