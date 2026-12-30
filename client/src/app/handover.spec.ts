import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'
import { mountOverServerContent } from './handover'
import { pendingLoads, useLoader } from './composables/useLoader'

const hostWith = (html: string) => {
  const host = document.createElement('div')
  host.id = 'app'
  host.innerHTML = html
  document.body.append(host)
  return host
}

// a page's loader that is still running
const startLoader = (load: () => Promise<unknown>) => {
  const scope = effectScope()
  scope.run(() => useLoader(load))
  return scope
}

describe('mountOverServerContent', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    pendingLoads.value = 0
  })
  afterEach(() => {
    vi.useRealTimers()
    document.body.innerHTML = ''
  })

  it('mounts straight into #app when the server sent no content', () => {
    const host = hostWith('')
    const mount = vi.fn()

    mountOverServerContent(mount, host)

    expect(mount).toHaveBeenCalledWith(host)
  })

  it('mounts next to the server content, out of sight, and keeps the server content until the data is there', async () => {
    const host = hostWith('<div id="server-content">from Rails</div>')
    let finish!: () => void
    const mount = vi.fn(() => {
      startLoader(() => new Promise<void>((resolve) => (finish = resolve)))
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
    }, host)

    await vi.advanceTimersByTimeAsync(100)
    expect(host.querySelector('#server-content')).not.toBeNull()

    finishSlow()
    await vi.advanceTimersByTimeAsync(60)
    expect(host.querySelector('#server-content')).toBeNull()
  })

  it('shows the app anyway when the data takes too long', async () => {
    const host = hostWith('<div id="server-content">from Rails</div>')
    mountOverServerContent(() => {
      startLoader(() => new Promise(() => {}))
    }, host)

    await vi.advanceTimersByTimeAsync(5001)

    expect(host.querySelector('#server-content')).toBeNull()
  })

  it('shows the app when a request fails', async () => {
    const host = hostWith('<div id="server-content">from Rails</div>')
    mountOverServerContent(() => {
      startLoader(() => Promise.reject(new Error('offline')))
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
