import { createApp } from 'vue'
import { createPinia } from 'pinia'
import '@shared/styles/theme.css'
import '@shared/styles/fonts'
import './styles/site.css'
import { createAppI18n } from '@shared/i18n'
import { resolveLocale } from '@shared/i18n/locale'
import App from './App.vue'
import { initAnalytics } from './analytics'
import { mountOverServerContent } from './handover'
import { setLocaleKey } from './locale'
import { createAppRouter } from './router'
import { useWishlist, WISHLIST_KEY } from './stores/wishlist'

async function bootstrap() {
  const app = createApp(App)
  const router = createAppRouter()
  initAnalytics(router)
  const { i18n, setLocale } = createAppI18n('app')

  const pinia = createPinia()
  app.use(pinia)
  app.use(router)
  app.use(i18n)
  app.provide(setLocaleKey, setLocale)

  // a dress saved or removed in another tab shows up here too
  window.addEventListener('storage', (event) => {
    if (event.key === WISHLIST_KEY || event.key === null) useWishlist(pinia).reload()
  })

  await router.isReady()
  // the URL locale wins, then the saved preference, then the default
  await setLocale(resolveLocale(router.currentRoute.value.params.locale as string | undefined))
  mountOverServerContent((target) => app.mount(target), document.getElementById('app') as HTMLElement)
}

void bootstrap()
