import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { VueWrapper } from '@vue/test-utils'
import { currentLocale } from '@shared/api'
import { stepsSectionApi } from '@shared/api/resources/stepsSection'
import StepsSectionView from './StepsSectionView.vue'
import { allByTestId, byTestId, flush, mountWithPlugins, setValue } from '../test/helpers'

vi.mock('@shared/api/resources/stepsSection', () => ({ stepsSectionApi: { get: vi.fn(), update: vi.fn() } }))

// the confirmation dialog itself is PrimeVue's: the test only sees the question and answers it
const asked = vi.hoisted(() => ({ key: '', accept: () => {} }))
vi.mock('../composables/useConfirm', () => ({
  useConfirm: () => (messageKey: string, accept: () => void) => {
    asked.key = messageKey
    asked.accept = accept
  },
}))

// views stay subscribed to the shared locale, so each one is unmounted after its test
const mounted: VueWrapper[] = []
const mountView = async () => {
  const { wrapper } = mountWithPlugins(StepsSectionView)
  mounted.push(wrapper)
  await flush()
}

const section = () => ({
  published: true,
  eyebrow: 'How it works',
  heading: 'Heading',
  steps: [
    { id: 'a', title: 'Choose', text: 'Browse' },
    { id: 'b', title: 'Book', text: 'Pick a time' },
  ],
})

const field = (id: string) => document.getElementById(id) as HTMLInputElement
const titles = () => allByTestId('step-title').map((input) => (input as HTMLInputElement).value)
const click = async (element: HTMLElement | undefined) => {
  element?.click()
  await flush()
}
const save = async () => {
  byTestId('steps-section-form')!.dispatchEvent(new Event('submit', { cancelable: true }))
  await flush()
}

beforeEach(() => {
  vi.clearAllMocks()
  currentLocale.value = 'en'
  vi.mocked(stepsSectionApi.get).mockResolvedValue(section())
  vi.mocked(stepsSectionApi.update).mockImplementation(async (input) => ({
    ...input,
    steps: input.steps.map((step, index) => ({ ...step, id: step.id ?? `new-${index}` })),
  }))
})
afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
})

describe('StepsSectionView', () => {
  it('loads the section: the hint, the fields and one card per step', async () => {
    await mountView()

    expect(document.body.textContent).toContain('Steps section')
    expect(byTestId('steps-section-hint')?.textContent).toContain('apply to all languages')
    expect(field('ss-published').checked).toBe(true)
    expect(field('ss-eyebrow').value).toBe('How it works')
    expect(field('ss-heading').value).toBe('Heading')
    expect(titles()).toEqual(['Choose', 'Book'])
    expect(allByTestId('step-text').map((input) => (input as HTMLTextAreaElement).value)).toEqual([
      'Browse',
      'Pick a time',
    ])
  })

  it('saves the edited fields and steps in one request', async () => {
    await mountView()

    setValue(field('ss-eyebrow'), 'Process')
    setValue(field('ss-heading'), 'New heading')
    setValue(allByTestId('step-title')[1]!, 'Reserve')
    await flush()
    await save()

    expect(stepsSectionApi.update).toHaveBeenCalledTimes(1)
    expect(stepsSectionApi.update).toHaveBeenCalledWith({
      published: true,
      eyebrow: 'Process',
      heading: 'New heading',
      steps: [
        { id: 'a', title: 'Choose', text: 'Browse' },
        { id: 'b', title: 'Reserve', text: 'Pick a time' },
      ],
    })
  })

  it('saves the published flag', async () => {
    await mountView()

    await click(field('ss-published'))
    await save()

    expect(vi.mocked(stepsSectionApi.update).mock.calls[0]![0].published).toBe(false)
  })

  it('adds a step without an id and gives it one after saving', async () => {
    await mountView()

    await click(byTestId('add-step')!)
    expect(titles()).toEqual(['Choose', 'Book', ''])
    setValue(allByTestId('step-title')[2]!, 'Try on')
    setValue(allByTestId('step-text')[2]!, 'In the salon')
    await flush()
    await save()

    const steps = vi.mocked(stepsSectionApi.update).mock.calls[0]![0].steps
    expect(steps[2]).toEqual({ id: undefined, title: 'Try on', text: 'In the salon' })
    expect(titles()).toEqual(['Choose', 'Book', 'Try on'])
  })

  it('moves a step up and down, and the end ones cannot move out', async () => {
    await mountView()

    expect((allByTestId('step-up')[0] as HTMLButtonElement).disabled).toBe(true)
    expect((allByTestId('step-down')[1] as HTMLButtonElement).disabled).toBe(true)

    await click(allByTestId('step-down')[0])
    expect(titles()).toEqual(['Book', 'Choose'])

    await click(allByTestId('step-up')[1])
    expect(titles()).toEqual(['Choose', 'Book'])

    await click(allByTestId('step-up')[1])
    await save()
    expect(vi.mocked(stepsSectionApi.update).mock.calls[0]![0].steps.map((step) => step.id)).toEqual(['b', 'a'])
  })

  it('removes a step after a confirmation', async () => {
    await mountView()

    await click(allByTestId('step-remove')[0])
    expect(asked.key).toBe('DELETE_STEP_MESSAGE')
    // nothing is removed before the answer
    expect(titles()).toEqual(['Choose', 'Book'])

    asked.accept()
    await flush()
    expect(titles()).toEqual(['Book'])

    await save()
    expect(vi.mocked(stepsSectionApi.update).mock.calls[0]![0].steps).toEqual([
      { id: 'b', title: 'Book', text: 'Pick a time' },
    ])
  })

  it('loads the texts of another language when it is chosen', async () => {
    await mountView()
    vi.mocked(stepsSectionApi.get).mockResolvedValue({
      published: true,
      eyebrow: 'Як це працює',
      heading: 'Заголовок',
      steps: [
        { id: 'a', title: 'Оберіть', text: 'Перегляньте' },
        { id: 'b', title: 'Запишіться', text: 'Оберіть час' },
      ],
    })

    currentLocale.value = 'ua'
    await flush()

    expect(stepsSectionApi.get).toHaveBeenCalledTimes(2)
    expect(field('ss-eyebrow').value).toBe('Як це працює')
    expect(titles()).toEqual(['Оберіть', 'Запишіться'])
  })

  it('shows an empty form when the section does not exist yet', async () => {
    vi.mocked(stepsSectionApi.get).mockResolvedValue({ published: null, eyebrow: null, heading: null, steps: [] })
    await mountView()

    expect(field('ss-published').checked).toBe(false)
    expect(field('ss-heading').value).toBe('')
    expect(allByTestId('step-card')).toHaveLength(0)
  })

  it('keeps the form when the section fails to load', async () => {
    vi.mocked(stepsSectionApi.get).mockRejectedValue(new Error('boom'))
    await mountView()

    expect(field('ss-heading').value).toBe('')
    expect(allByTestId('step-card')).toHaveLength(0)
  })
})
