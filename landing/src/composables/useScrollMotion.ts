import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/**
 * Option A Hybrid Scroll Motion Composable.
 *
 * - Primary path: browsers supporting native CSS Scroll-Driven Animations
 *   (`animation-timeline: view()`) run continuous, bidirectional 60/120fps
 *   compositor-thread motion purely in CSS (`main.css`), with zero JS scroll cost.
 * - Fallback path: bidirectional `IntersectionObserver` on every `[data-ut-motion]`
 *   descendant inside `containerRef`, toggling directional enter/exit classes
 *   (`.ut-motion-in`, `.ut-motion-from-bottom`, `.ut-motion-from-top`) as the user
 *   scrolls down or up.
 * - Accessibility: never hides content if `prefers-reduced-motion: reduce` is set
 *   or `IntersectionObserver` is unavailable.
 */
export function useScrollMotion(containerRef: Ref<HTMLElement | null>) {
  const usesNativeScrollTimeline = ref(false)
  let observer: IntersectionObserver | null = null
  let observedNodes: HTMLElement[] = []

  onMounted(() => {
    if (typeof window === 'undefined') return

    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    const nativeSupported =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline', 'view()')

    if (nativeSupported) {
      usesNativeScrollTimeline.value = true
      return
    }

    if (typeof IntersectionObserver === 'undefined' || !containerRef.value) return

    const root = containerRef.value
    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-ut-motion]'))
    if (targets.length === 0) return

    observedNodes = targets
    for (const el of targets) {
      el.classList.add('ut-motion-fallback')
    }

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target as HTMLElement
          if (entry.isIntersecting) {
            el.classList.add('ut-motion-in')
            el.classList.remove('ut-motion-from-bottom', 'ut-motion-from-top')
          } else {
            el.classList.remove('ut-motion-in')
            const aboveViewport = entry.boundingClientRect.top < 0
            if (aboveViewport) {
              el.classList.add('ut-motion-from-top')
              el.classList.remove('ut-motion-from-bottom')
            } else {
              el.classList.add('ut-motion-from-bottom')
              el.classList.remove('ut-motion-from-top')
            }
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: '0px 0px -6% 0px',
      },
    )

    for (const el of targets) {
      observer.observe(el)
    }
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    observer = null
    for (const el of observedNodes) {
      el.classList.remove(
        'ut-motion-fallback',
        'ut-motion-in',
        'ut-motion-from-bottom',
        'ut-motion-from-top',
      )
    }
    observedNodes = []
  })

  return { usesNativeScrollTimeline }
}
