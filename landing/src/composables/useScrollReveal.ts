import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/**
 * Progressive-enhancement scroll reveal composable.
 * Respects `prefers-reduced-motion` and never hides content if IntersectionObserver is unavailable.
 */
export function useScrollReveal(target: Ref<HTMLElement | null>) {
  const isVisible = ref(true)
  let observer: IntersectionObserver | null = null

  onMounted(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      isVisible.value = true
      return
    }
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced || !target.value) {
      isVisible.value = true
      return
    }

    isVisible.value = false
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            isVisible.value = true
            observer?.disconnect()
            observer = null
            break
          }
        }
      },
      { threshold: 0.12 },
    )
    observer.observe(target.value)
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
  })

  return { isVisible }
}
