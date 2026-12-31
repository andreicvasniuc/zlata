import { onScopeDispose, ref, shallowRef } from 'vue'
import { FetchError } from '@shared/api'

// Thrown by loaders for things that exist in the API but are not part of the site (unpublished items).
export class NotFoundError extends Error {}

// How many loaders are still running (or showing their spinner). The page that Rails rendered stays on screen until it
// is back to zero for the first time (see handover.ts).
export const pendingLoads = ref(0)
// The same for the loaders of the main content of a page (`page: true`), and whether one of them has failed (not with a
// 404): the app then has nothing better to show than the page from the server.
export const pendingPageLoads = ref(0)
export const pageLoadFailed = ref(false)

// Runs a loading function and tracks its state. The spinner stays up for 50ms after the data arrives, as it did on
// the old site, so a fast response does not flash the page.
export function useLoader<T>(load: () => Promise<T>, { page = false } = {}) {
  const data = shallowRef<T>()
  const loading = ref(true)
  const notFound = ref(false)
  const failed = ref(false)
  let timer: ReturnType<typeof setTimeout> | undefined
  let counted = false
  let disposed = false

  const uncount = () => {
    if (!counted) return
    counted = false
    pendingLoads.value--
    if (page) pendingPageLoads.value--
  }

  const run = async () => {
    loading.value = true
    notFound.value = false
    failed.value = false
    if (!counted) {
      counted = true
      pendingLoads.value++
      if (page) pendingPageLoads.value++
    }
    try {
      data.value = await load()
    } catch (error) {
      data.value = undefined
      if (error instanceof NotFoundError || (error instanceof FetchError && error.status === 404)) notFound.value = true
      else {
        failed.value = true
        if (page && !disposed) pageLoadFailed.value = true
      }
    } finally {
      timer = setTimeout(() => {
        loading.value = false
        uncount()
      }, 50)
    }
  }

  onScopeDispose(() => {
    disposed = true
    clearTimeout(timer)
    uncount()
  })
  const ready = run()

  return { data, loading, notFound, failed, ready }
}
