import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises } from '@vue/test-utils'
import { mountWithApp } from '../test/helpers'
import AppLayout from './AppLayout.vue'

describe('language of the public site', () => {
  afterEach(() => {
    vi.clearAllMocks()
    document.body.replaceChildren()
  })

  it('follows the URL: a prefix names it, and is remembered', async () => {
    const { setLocale } = await mountWithApp(AppLayout, { path: '/en/contacts', locale: 'ua' })

    expect(setLocale).toHaveBeenCalledWith('en', { save: true })
  })

  it('goes back to Ukrainian at an unprefixed URL, without touching the saved language', async () => {
    const { router, setLocale } = await mountWithApp(AppLayout, { path: '/en/contacts', locale: 'en' })
    expect(setLocale).not.toHaveBeenCalled()

    await router.push('/contacts')
    await flushPromises()

    expect(setLocale).toHaveBeenCalledExactlyOnceWith('ua', { save: false })
  })
})
