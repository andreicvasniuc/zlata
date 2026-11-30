import { afterEach, describe, expect, it } from 'vitest'
import type { StepsSectionStep } from '@shared/types'
import { mountWithApp } from '../test/helpers'
import StepsSection from './StepsSection.vue'

const steps: StepsSectionStep[] = [
  { id: 'a', title: 'Choose online', text: 'Browse the collections.' },
  { id: 'b', title: 'Book a fitting', text: 'Choose a time.' },
  { id: 'c', title: 'Try on', text: 'Line one\nLine two' },
]

afterEach(() => document.body.replaceChildren())

async function mountSection(props: Record<string, unknown> = {}) {
  const { wrapper } = await mountWithApp(StepsSection, {
    props: { eyebrow: 'How it works', heading: 'From first look to perfect fit', steps, ...props },
  })
  return wrapper
}

const exists = (wrapper: Awaited<ReturnType<typeof mountSection>>) =>
  wrapper.find('[data-testid="steps-section"]').exists()

describe('StepsSection', () => {
  it('renders the eyebrow, the heading and the steps numbered 01… in order', async () => {
    const wrapper = await mountSection()

    expect(wrapper.get('.eyebrow').text()).toBe('How it works')
    expect(wrapper.get('h2').text()).toBe('From first look to perfect fit')
    expect(wrapper.findAll('[data-testid="steps-item"] .steps-number').map((number) => number.text())).toEqual([
      '01',
      '02',
      '03',
    ])
    expect(wrapper.findAll('.steps-title').map((title) => title.text())).toEqual([
      'Choose online',
      'Book a fitting',
      'Try on',
    ])
    expect(wrapper.findAll('.steps-text')[0]!.text()).toBe('Browse the collections.')
  })

  it('hides the numbers from screen readers and names the section by its heading', async () => {
    const wrapper = await mountSection()

    expect(wrapper.get('.steps-number').attributes('aria-hidden')).toBe('true')
    expect(wrapper.find('ol.steps-list').exists()).toBe(true)
    expect(wrapper.get('section').attributes('aria-labelledby')).toBe(wrapper.get('h2').attributes('id'))
  })

  it('keeps the line breaks of a text and shows no HTML', async () => {
    const wrapper = await mountSection({ steps: [{ id: 'a', title: 'T', text: 'Line one\nLine two <b>bold</b>' }] })

    const text = wrapper.get('.steps-text')
    expect(text.text()).toBe('Line one\nLine two <b>bold</b>')
    expect(text.find('b').exists()).toBe(false)
  })

  it('renders nothing when the list is empty', async () => {
    expect(exists(await mountSection({ steps: [] }))).toBe(false)
  })

  it('skips the steps without a title, and the numbers count the ones that are shown', async () => {
    const wrapper = await mountSection({
      steps: [
        { id: 'a', title: 'First', text: 'one' },
        { id: 'b', title: '', text: 'no title' },
        { id: 'c', title: null, text: 'no title either' },
        { id: 'd', title: '   ', text: 'blank title' },
        { id: 'e', title: 'Second', text: 'two' },
      ],
    })

    expect(wrapper.findAll('.steps-title').map((title) => title.text())).toEqual(['First', 'Second'])
    expect(wrapper.findAll('.steps-number').map((number) => number.text())).toEqual(['01', '02'])
  })

  it('renders nothing when no step has a title', async () => {
    expect(exists(await mountSection({ steps: [{ id: 'a', title: '', text: 'x' }] }))).toBe(false)
  })

  it('leaves out the eyebrow and the heading when they are empty', async () => {
    const wrapper = await mountSection({ eyebrow: '', heading: null })

    expect(wrapper.find('.eyebrow').exists()).toBe(false)
    expect(wrapper.find('h2').exists()).toBe(false)
    expect(wrapper.get('section').attributes('aria-labelledby')).toBeUndefined()
    expect(wrapper.findAll('.steps-item')).toHaveLength(3)
  })

  it('shows a step without a text, title only', async () => {
    const wrapper = await mountSection({ steps: [{ id: 'a', title: 'Only title', text: null }] })

    expect(wrapper.get('.steps-title').text()).toBe('Only title')
    expect(wrapper.find('.steps-text').exists()).toBe(false)
  })

  it('uses as many columns as there are steps, up to four', async () => {
    const three = await mountSection()
    expect(three.get('.steps-list').attributes('style')).toContain('--steps-columns: 3')

    const many = await mountSection({
      steps: Array.from({ length: 6 }, (_, index) => ({ id: `s${index}`, title: `Step ${index}` })),
    })
    expect(many.get('.steps-list').attributes('style')).toContain('--steps-columns: 4')
    expect(many.findAll('.steps-item')).toHaveLength(6)
  })
})
