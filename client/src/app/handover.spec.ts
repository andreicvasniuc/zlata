import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { mountOverServerContent } from './handover'
import { NotFoundError, pageLoadFailed, pendingLoads, pendingPageLoads, useLoader } from './composables/useLoader'

const hostWith = (html: string) => {
  const host = document.createElement('div')
  host.id = 'app'
  host.innerHTML = html
  document.body.append(host)
  return host
}

// a page's loader that is still running
const startLoader = (load: () => Promise<unknown>, options?: { page: boolean }) => {
  const scope = effectScope()
  scope.run(() => useLoader(load, options))
  return scope
}

describe('mountOverServerContent', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    pendingLoads.value = 0
    pendingPageLoads.value = 0
    pageLoadFailed.value = false
  })
  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  it('mounts straight into #app when the server sent no content', () => {
    const host = hostWith('')
    const mount = vi.fn(() => vi.fn())

    mountOverServerContent(mount, host)

    expect(mount).toHaveBeenCalledWith(host)
  })

  it('mounts next to the server content, out of sight, and keeps the server content until the data is there', async () => {
    const host = hostWith('<div id="server-content">from Rails</div>')
    let finish!: () => void
    const mount = vi.fn(() => {
      startLoader(() => new Promise<void>((resolve) => (finish = resolve)))
      return vi.fn()
    })

    mountOverServerContent(mount, host)

    const target = host.lastElementChild as HTMLElement
    expect(mount).toHaveBeenCalledWith(target)
    expect(target.id).not.toBe('server-content')
    expect(target.style.visibility).toBe('hidden')
    expect(host.querySelector('#server-content')).not.toBeNull()

    finish()
    await vi.advanceTimersByTimeAsync(60)

    expect(host.querySelector('#server-content')).toBeNull()
    expect(target.getAttribute('style')).toBeNull()
  })

  it('waits for every loader of the page', async () => {
    const host = hostWith('<div id="server-content">from Rails</div>')
    let finishSlow!: () => void
    mountOverServerContent(() => {
      startLoader(() => Promise.resolve())
      startLoader(() => new Promise<void>((resolve) => (finishSlow = resolve)))
      return vi.fn()
    }, host)

    await vi.advanceTimersByTimeAsync(100)
    expect(host.querySelector('#server-content')).not.toBeNull()

    finishSlow()
    await vi.advanceTimersByTimeAsync(60)
    expect(host.querySelector('#server-content')).toBeNull()
  })

  it('shows the app anyway when a minor part takes too long', async () => {
    const host = hostWith('<div id="server-content">from Rails</div>')
    mountOverServerContent(() => {
      startLoader(() => Promise.resolve(), { page: true })
      startLoader(() => new Promise(() => {}))
      return vi.fn()
    }, host)

    await vi.advanceTimersByTimeAsync(4000)
    expect(host.querySelector('#server-content')).not.toBeNull()

    await vi.advanceTimersByTimeAsync(1001)
    expect(host.querySelector('#server-content')).toBeNull()
  })

  it('keeps the server content while the main content of the page is loading, however long', async () => {
    const host = hostWith('<div id="server-content">from Rails</div>')
    let finish!: () => void
    mountOverServerContent(() => {
      startLoader(() => new Promise<void>((resolve) => (finish = resolve)), { page: true })
      return vi.fn()
    }, host)

    await vi.advanceTimersByTimeAsync(20_000)
    expect(host.querySelector('#server-content')).not.toBeNull()

    finish()
    await vi.advanceTimersByTimeAsync(60)
    expect(host.querySelector('#server-content')).toBeNull()
  })

  it('shows the app when a request for a minor part fails', async () => {
    const host = hostWith('<div id="server-content">from Rails</div>')
    mountOverServerContent(() => {
      startLoader(() => Promise.reject(new Error('offline')))
      return vi.fn()
    }, host)

    await vi.advanceTimersByTimeAsync(60)

    expect(host.querySelector('#server-content')).toBeNull()
  })

  it('removes the app and keeps the server page and its title when the main content fails to load', async () => {
    document.title = 'Title from Rails'
    const host = hostWith('<div id="server-content">from Rails</div>')
    const unmount = vi.fn()
    mountOverServerContent(() => {
      startLoader(() => Promise.reject(new Error('offline')), { page: true })
      // what the failed view would set
      void Promise.resolve().then(() => (document.title = 'Page not found'))
      return unmount
    }, host)

    await vi.advanceTimersByTimeAsync(6000)

    expect(unmount).toHaveBeenCalledOnce()
    expect(host.innerHTML).toBe('<div id="server-content">from Rails</div>')
    expect(document.title).toBe('Title from Rails')
  })

  it('shows the app when the main content answers 404: the page is gone', async () => {
    const host = hostWith('<div id="server-content">from Rails</div>')
    mountOverServerContent(() => {
      startLoader(() => Promise.reject(new NotFoundError('gone')), { page: true })
      return vi.fn()
    }, host)

    await vi.advanceTimersByTimeAsync(60)

    expect(host.querySelector('#server-content')).toBeNull()
  })
})

describe('useLoader pendingLoads', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    pendingLoads.value = 0
  })
  afterEach(() => vi.useRealTimers())

  it('counts a loader until its spinner is gone, and stops counting when its page is left', async () => {
    const scope = startLoader(() => Promise.resolve())
    const leaving = startLoader(() => new Promise(() => {}))
    expect(pendingLoads.value).toBe(2)

    await vi.advanceTimersByTimeAsync(60)
    expect(pendingLoads.value).toBe(1)

    leaving.stop()
    expect(pendingLoads.value).toBe(0)
    scope.stop()
    expect(pendingLoads.value).toBe(0)
  })
})
