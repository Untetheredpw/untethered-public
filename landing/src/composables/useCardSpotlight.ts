import { onBeforeUnmount, onMounted, type Ref } from 'vue'

/**
 * Lightweight pointer-tracked radial spotlight for `.ut-bento-card` surfaces.
 *
 * - Runs only on fine-pointer hover-capable devices and respects `prefers-reduced-motion`.
 * - Uses CSSOM `element.style.setProperty` (compliant with strict `style-src 'self'` CSP).
 * - Throttled via `requestAnimationFrame` with a single delegated listener per container.
 */
export function useCardSpotlight(containerRef: Ref<HTMLElement | null>) {
  let activeCard: HTMLElement | null = null
  let rafId: number | null = null
  let pendingX = 0
  let pendingY = 0
  let boundRoot: HTMLElement | null = null

  function flushPosition(): void {
    rafId = null
    if (!activeCard) return
    activeCard.style.setProperty('--ut-mx', `${pendingX}px`)
    activeCard.style.setProperty('--ut-my', `${pendingY}px`)
  }

  function handlePointerMove(event: PointerEvent): void {
    const target = event.target as HTMLElement | null
    const card = target?.closest<HTMLElement>('.ut-bento-card') ?? null

    if (activeCard && activeCard !== card) {
      activeCard.classList.remove('ut-spotlight-active')
    }

    if (!card) {
      activeCard = null
      return
    }

    activeCard = card
    const rect = card.getBoundingClientRect()
    pendingX = Math.round(event.clientX - rect.left)
    pendingY = Math.round(event.clientY - rect.top)
    card.classList.add('ut-spotlight-active')

    if (rafId === null) {
      rafId = window.requestAnimationFrame(flushPosition)
    }
  }

  function handlePointerLeave(): void {
    if (activeCard) {
      activeCard.classList.remove('ut-spotlight-active')
      activeCard = null
    }
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId)
      rafId = null
    }
  }

  onMounted(() => {
    if (typeof window === 'undefined' || !containerRef.value) return

    const canHover =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const reduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!canHover || reduced) return

    boundRoot = containerRef.value
    boundRoot.addEventListener('pointermove', handlePointerMove, { passive: true })
    boundRoot.addEventListener('pointerleave', handlePointerLeave, { passive: true })
  })

  onBeforeUnmount(() => {
    if (boundRoot) {
      boundRoot.removeEventListener('pointermove', handlePointerMove)
      boundRoot.removeEventListener('pointerleave', handlePointerLeave)
      boundRoot = null
    }
    handlePointerLeave()
  })
}
