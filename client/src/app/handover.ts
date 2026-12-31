import { watch } from 'vue'
import { pageLoadFailed, pendingLoads, pendingPageLoads } from './composables/useLoader'

// How long the page from the server waits for the less important parts of the app before the app is shown anyway.
const MAX_WAIT_MS = 5000

// Rails puts the page content into `#server-content` inside `#app`. The app is mounted next to it, out of sight but
// laid out at the size of the window, and takes over once its pages have their data. Until then visitors and search
// engines see the server's page, so nothing is replaced by a spinner.
//
// The main content of the page is never swapped for less: while it is still loading the server's page stays, and if
// loading it fails the app is removed and the server's page is kept, with its title and its plain links.
// `mount` returns the function that removes the app again.
export function mountOverServerContent(mount: (target: HTMLElement) => () => void, host: HTMLElement): void {
  const serverContent = host.querySelector('#server-content')
  if (!serverContent) {
    mount(host)
    return
  }

  const serverTitle = document.title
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
  const unmount = mount(target)

  let settled = false
  let overdue = false
  const timer = setTimeout(() => {
    overdue = true
    settle()
  }, MAX_WAIT_MS)
  const stopWatching = watch([pendingLoads, pendingPageLoads, pageLoadFailed], settle, { flush: 'post' })

  function settle() {
    if (settled) return
    if (pageLoadFailed.value) keepServerContent()
    else if (pendingLoads.value === 0 || (overdue && pendingPageLoads.value === 0)) reveal()
  }

  function finish() {
    settled = true
    stopWatching()
    clearTimeout(timer)
  }

  function reveal() {
    finish()
    serverContent?.remove()
    target.removeAttribute('style')
  }

  function keepServerContent() {
    finish()
    unmount()
    target.remove()
    document.title = serverTitle
  }

  settle()
}
