import { describe, expect, it } from 'vitest'
import { contactChannel, contactHref } from './contactLink'

describe('contactChannel', () => {
  it.each([
    ['ti-email', 'a@b.co', 'email'],
    ['ti-mobile', '+40 123 456 789', 'phone'],
    ['ti-viber', '+40 123 456 789', 'viber'],
    ['ti-whatsapp', '+40 123 456 789', 'whatsapp'],
    ['ti-telegram', '@zlata_fashion', 'telegram'],
  ])('names the channel of a %s contact', (cssClass, value, channel) => {
    expect(contactChannel(contactHref(cssClass, value)!)).toBe(channel)
  })

  it('falls back to "other"', () => {
    expect(contactChannel('https://example.com')).toBe('other')
  })
})
