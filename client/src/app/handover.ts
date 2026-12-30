import { watch } from 'vue'
import { pendingLoads } from './composables/useLoader'

// How long the page from the server may wait for the app to load its data before the app is shown anyway.
const MAX_WAIT_MS = 5000

// Rails puts the page content into `#server-content` inside `#app`. The app is mounted next to it, out of sight but
// laid out at the size of the window, and takes over once its pages have their data. Until then visitors and search
// engines see the server's page, so nothing is replaced by a spinner.
export function mountOverServerContent(mount: (target: HTMLElement) => void, host: HTMLElement): void {
  const serverContent = host.querySelector('#server-content')
  if (!serverContent) {
    mount(host)
    return
  }

  const target = document.createElement('div')
  // out of sight and out of the way, but laid out: the slider and the gallery measure themselves on start
  Object.assign(target.style, {
    position: 'fixed',
    inset: '0',
    overflow: 'hidden',
    visibility: 'hidden',
    pointerEvents: 'none',
  })
  host.append(target)
  mount(target)

  let revealed = false
  const timer = setTimeout(reveal, MAX_WAIT_MS)
  const stopWatching = watch(pendingLoads, (count) => count === 0 && reveal(), { flush: 'post' })

  function reveal() {
    if (revealed) return
    revealed = true
    stopWatching()
    clearTimeout(timer)
    serverContent?.remove()
    target.removeAttribute('style')
  }

  if (pendingLoads.value === 0) reveal()
}
