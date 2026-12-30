import type { SavedPage } from '../../types'
import { adminApi } from '../index'

export type SavedPageInput = Required<{ [K in keyof SavedPage]: string }>

// the text of the Saved page, in the current locale
export const savedPageApi = {
  get: () => adminApi.get<SavedPage>('/saved_page'),
  update: (saved_page: SavedPageInput) => adminApi.put<SavedPage>('/saved_page', { saved_page }),
}
