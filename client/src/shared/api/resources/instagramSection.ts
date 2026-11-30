import type { InstagramSection, Id } from '../../types'
import { adminApi } from '../index'

// a tile without an id is a new one
export interface InstagramSectionTileInput {
  id?: Id
  image_url: string
  post_url: string
  alt: string
}

export interface InstagramSectionInput {
  heading: string
  link_label: string
  published: boolean
  tiles: InstagramSectionTileInput[]
}

// The Instagram section of the home page, edited and saved as a whole. The texts are in the current locale, the tiles,
// their order, their URLs and `published` are shared by all locales.
export const instagramSectionApi = {
  get: () => adminApi.get<InstagramSection>('/instagram_section'),
  update: (instagram_section: InstagramSectionInput) =>
    adminApi.patch<InstagramSection>('/instagram_section', { instagram_section }),
}
